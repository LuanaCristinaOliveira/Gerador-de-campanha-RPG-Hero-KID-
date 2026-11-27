import React, { useState, useRef, useEffect } from 'react';
import { 
  Printer, CheckSquare, Sparkles, Map, Users, 
  Scissors, Download, X, Check, MapPin
} from 'lucide-react';
import { Campaign, Character, NPC, Creature, PrintableCard, AdventureMap } from '../types/rpg';
import { DEFAULT_ADVENTURE_MAPS } from '../data/defaultCampaign';

interface MasterKitPrintProps {
  campaign: Campaign;
  characters: Character[];
  npcs: NPC[];
  creatures: Creature[];
  cards: PrintableCard[];
  maps?: AdventureMap[];
  mainMapId?: string;
  selectedPrintMapIds?: string[];
  onTogglePrintMap?: (mapId: string) => void;
  onSelectCampaignPrintMaps?: (campaignKey: string) => void;
  onClearPrintMaps?: () => void;
  playersCount: number;
  setPlayersCount: (count: number) => void;
  selectedHeroIds: string[];
  onToggleHeroSelection: (heroId: string) => void;
  onUpdateNpc?: (npc: NPC) => void;
  onUpdateCreature?: (creature: Creature) => void;
  onOpenGenerateMapModal?: () => void;
}

export const MasterKitPrint: React.FC<MasterKitPrintProps> = ({
  campaign,
  characters,
  npcs,
  creatures,
  cards,
  maps = DEFAULT_ADVENTURE_MAPS,
  mainMapId,
  selectedPrintMapIds,
  onTogglePrintMap,
  onSelectCampaignPrintMaps,
  onClearPrintMaps,
  playersCount,
  setPlayersCount,
  selectedHeroIds,
  onToggleHeroSelection,
  onUpdateNpc,
  onUpdateCreature,
  onOpenGenerateMapModal
}) => {
  const [activeSection, setActiveSection] = useState<'all' | 'guide' | 'characters' | 'maps' | 'cards' | 'bestiary' | 'rules' | 'tokens' | 'miniatures' | 'diary'>('all');
  const [showPrintNotice, setShowPrintNotice] = useState(false);
  const [isPreparingPrint, setIsPreparingPrint] = useState(false);
  const [selectionHint, setSelectionHint] = useState(false);
  const [hasGridCombat, setHasGridCombat] = useState<boolean>(() =>
    campaign.sessions.some((s) => s.hasGridCombat ?? true)
  );
  const [hasExploration, setHasExploration] = useState<boolean>(() =>
    campaign.sessions.some((s) => s.hasExploration ?? true)
  );
  const printableContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setHasGridCombat(campaign.sessions.some((s) => s.hasGridCombat ?? true));
    setHasExploration(campaign.sessions.some((s) => s.hasExploration ?? true));
  }, [campaign.id, campaign.sessions]);

  // Fichas selecionadas manualmente pelo Mestre (evita desperdício de papel A4)
  const selectedCharacters = characters.filter((c) => selectedHeroIds.includes(c.id));

  // NPCs apenas quando relevantes para movimentação no mapa
  const relevantMapNpcs = npcs.filter((n) => Boolean(n.relevantForMap));

  // Escala automática das miniaturas de monstros conforme nº de crianças e tipo
  const getScaledMonsterCount = (c: Creature): number => {
    if (typeof c.miniatureCount === 'number') {
      if (c.monsterType === 'Lacaio') {
        return Math.max(0, Math.min(c.miniatureCount, Math.max(1, playersCount + 1)));
      }
      return Math.max(0, c.miniatureCount);
    }
    if (c.monsterType === 'Lacaio') return Math.max(1, playersCount);
    if (c.monsterType === 'Monstro Normal' || c.monsterType === 'Monstro Comum') {
      return Math.max(1, Math.ceil(playersCount / 2));
    }
    return 1;
  };

  const monsterMiniItems = creatures
    .map((c) => ({ creature: c, count: getScaledMonsterCount(c) }))
    .filter((item) => item.count > 0);
  const totalMonsterMinis = monsterMiniItems.reduce((acc, item) => acc + item.count, 0);

  // Mapas selecionados exclusivamente para impressão (nunca adiciona mapas não selecionados)
  const effectiveSelectedMapIds = selectedPrintMapIds ?? maps.map((m) => m.id);
  const printableMaps = maps.filter((m) => effectiveSelectedMapIds.includes(m.id));

  // Tabela condicional oficial de geração de materiais
  const shouldIncludeHeroSheets = true; // Sempre
  const shouldIncludeMaps = (hasExploration || hasGridCombat) && printableMaps.length > 0;
  const shouldIncludeGmScreen = campaign.sessions.length > 0 || creatures.length > 0 || campaign.challenges.length > 0;
  const shouldIncludeHeroMinis = hasGridCombat && selectedCharacters.length > 0;
  const shouldIncludeMonsterMinis = hasGridCombat && totalMonsterMinis > 0;
  const shouldIncludeNpcMinis = (hasGridCombat || hasExploration) && relevantMapNpcs.length > 0;
  const shouldIncludeAnyMinis = shouldIncludeHeroMinis || shouldIncludeMonsterMinis || shouldIncludeNpcMinis;

  // Inlines all images in the printable container as Base64 data URLs
  // This ensures images NEVER fail to display when printing or downloading as standalone HTML/PDF
  const inlineImagesAsBase64 = async (container: HTMLElement): Promise<string> => {
    const clone = container.cloneNode(true) as HTMLElement;
    const origImgs = container.querySelectorAll('img');
    const cloneImgs = clone.querySelectorAll('img');

    for (let i = 0; i < origImgs.length; i++) {
      const orig = origImgs[i];
      const target = cloneImgs[i];
      if (!orig || !target) continue;

      try {
        const currentSrc = orig.currentSrc || orig.src || '';
        if (currentSrc.startsWith('data:')) {
          target.src = currentSrc;
          continue;
        }
        if (orig.complete && orig.naturalWidth > 0) {
          const canvas = document.createElement('canvas');
          canvas.width = orig.naturalWidth;
          canvas.height = orig.naturalHeight;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(orig, 0, 0);
            target.src = canvas.toDataURL('image/jpeg', 0.95);
          }
        } else {
          // If not yet loaded or tainted, fetch and convert to Data URL
          if (currentSrc) {
            const res = await fetch(currentSrc);
            const blob = await res.blob();
            const base64 = await new Promise<string>((resolve) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(reader.result as string);
              reader.readAsDataURL(blob);
            });
            target.src = base64;
          }
        }
      } catch (err) {
        console.warn('Image inlining fallback for:', orig.src, err);
        // Ensure absolute URL if base64 conversion fails
        if (!target.src.startsWith('http') && !target.src.startsWith('data:')) {
          target.src = window.location.origin + (orig.getAttribute('src') || '');
        }
      }
    }

    return clone.innerHTML;
  };

  const generatePrintableHtml = async () => {
    const printEl = printableContainerRef.current;
    if (!printEl) return '';

    const contentHtml = await inlineImagesAsBase64(printEl);

    return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Hero Kids - ${campaign.name} (Kit de Impressão A4)</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
  <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
  <style>
    @page { size: A4 portrait; margin: 8mm; }
    body { font-family: 'Plus Jakarta Sans', sans-serif; background: white; color: #0f172a; padding: 10mm; }
    h1, h2, h3, h4, h5, h6 { font-family: 'Outfit', sans-serif; }
    img { max-width: 100%; height: auto; display: block; }
    .page-break { page-break-after: always !important; break-after: page !important; }
    .avoid-break { page-break-inside: avoid !important; break-inside: avoid !important; }
    .cutout-card { border: 2px dashed #64748b !important; page-break-inside: avoid !important; break-inside: avoid !important; background: white !important; color: black !important; }
    @media print {
      body { padding: 0 !important; }
      .no-print { display: none !important; }
      .page-break { page-break-after: always !important; break-after: page !important; }
      .avoid-break { page-break-inside: avoid !important; break-inside: avoid !important; }
    }
  </style>
</head>
<body class="bg-white text-slate-900">
  <div class="no-print" style="position: sticky; top: 0; z-index: 1000; background: #fef3c7; border: 2px solid #f59e0b; padding: 14px 20px; margin-bottom: 24px; border-radius: 12px; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); font-family: sans-serif;">
    <div>
      <strong style="color: #92400e; font-size: 15px; display: block;">📜 Kit Hero Kids Oficial · Pronto para Impressão A4</strong>
      <span style="color: #78350f; font-size: 12px;">Imagens em alta resolução incorporadas diretamente no arquivo. Pressione <strong>Ctrl+P</strong> (ou <strong>Cmd+P</strong>) para imprimir ou salvar como PDF.</span>
    </div>
    <button onclick="window.print()" style="background: #d97706; color: white; border: none; padding: 10px 20px; font-weight: bold; border-radius: 8px; cursor: pointer; font-size: 13px; display: flex; align-items: center; gap: 8px;">
      🖨️ IMPRIMIR AGORA (Ctrl+P)
    </button>
  </div>
  ${contentHtml}
  <script>
    window.addEventListener('load', function() {
      setTimeout(function() {
        try { window.print(); } catch(e) { console.warn(e); }
      }, 500);
    });
  </script>
</body>
</html>`;
  };

  const handleDownloadPrintableHtml = async () => {
    setIsPreparingPrint(true);
    try {
      const fullHtml = await generatePrintableHtml();
      if (!fullHtml) return;

      const blob = new Blob([fullHtml], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Hero-Kids-${campaign.name.replace(/[^a-zA-Z0-9]/g, '_')}-Kit-A4.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.warn('Erro ao baixar kit:', err);
    } finally {
      setIsPreparingPrint(false);
    }
  };

  const handlePrint = async () => {
    setShowPrintNotice(true);
    setIsPreparingPrint(true);

    try {
      // 1. Generate self-contained HTML with inlined images
      const printableHtml = await generatePrintableHtml();

      // 2. Try iframe printing method with embedded images
      const iframe = document.createElement('iframe');
      iframe.id = 'hero-kids-print-frame';
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      document.body.appendChild(iframe);

      const doc = iframe.contentWindow?.document;
      if (doc) {
        doc.open();
        doc.write(printableHtml);
        doc.close();

        setTimeout(() => {
          try {
            iframe.contentWindow?.focus();
            iframe.contentWindow?.print();
          } catch (e) {
            console.warn('Iframe print error, falling back to window.print():', e);
            window.print();
          } finally {
            setTimeout(() => {
              const el = document.getElementById('hero-kids-print-frame');
              if (el) document.body.removeChild(el);
            }, 5000);
          }
        }, 800);
      } else {
        window.print();
      }
    } catch (err) {
      console.warn('Print error fallback:', err);
      try { window.print(); } catch (e) { /* ignore */ }
    } finally {
      setIsPreparingPrint(false);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      
      {/* Top Banner (No Print) */}
      <div className="no-print bg-slate-900/95 border-2 border-amber-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
            <Printer className="w-4 h-4" />
            <span>Execução 100% Presencial · Sistema Hero Kids Oficial de Justin Halliday</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-amber-100 font-display">
            Kit do Mestre para Impressão (A4)
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
            Todos os materiais físicos necessários para jogar Hero Kids presencialmente sem nenhuma tela: cartões oficiais dos heróis (com os 4 grupos de combate e as 3 caixas de dano), monstros, mapas de grade, cartas de recortar com Poções de Cura e Escudo do Mestre.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-6 py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-amber-950 font-extrabold text-sm rounded-xl shadow-lg shadow-amber-900/30 transition-all cursor-pointer"
            title="Abrir diálogo de impressão no navegador"
          >
            <Printer className="w-5 h-5 fill-amber-950 text-amber-950" />
            <span>Imprimir aventura</span>
          </button>

          <button
            onClick={handleDownloadPrintableHtml}
            className="flex items-center gap-2 px-4 py-3.5 bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold rounded-xl border border-amber-500/30 transition-all cursor-pointer"
            title="Baixar arquivo A4 para abrir no computador e salvar como PDF ou imprimir"
          >
            <Download className="w-4 h-4 text-amber-400" />
            <span>Baixar Kit A4 (PDF)</span>
          </button>
        </div>
      </div>

      {/* Help Banner if iframe blocks modal */}
      {showPrintNotice && (
        <div className="no-print p-4 rounded-2xl bg-amber-950/40 border-2 border-amber-500/50 text-xs text-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
          <div className="flex items-start gap-3">
            <Printer className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="block text-amber-300 font-bold text-sm mb-0.5">
                Comando de impressão acionado!
              </strong>
              <span>
                Se a janela de impressão não abrir automaticamente no seu navegador (devido a permissões de quadros/iframes), você pode <strong>teclar Ctrl+P (ou Cmd+P no Mac)</strong> ou clicar no botão ao lado para <strong>baixar o arquivo A4 oficial</strong> e abrir diretamente no seu navegador fora do quadro.
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleDownloadPrintableHtml}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-amber-950 font-extrabold rounded-lg text-xs cursor-pointer flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Baixar Arquivo A4</span>
            </button>
            <button
              onClick={() => setShowPrintNotice(false)}
              className="p-2 text-slate-400 hover:text-white cursor-pointer"
              title="Fechar aviso"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Painel de Configuração da Mesa & Economia de Papel (No Print) */}
      <div className="no-print bg-slate-900/95 border border-amber-500/30 rounded-3xl p-5 sm:p-6 space-y-5 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-amber-200 flex items-center gap-2 font-display">
              <Users className="w-5 h-5 text-amber-400" />
              1. Escolha Quantas Crianças Vão Jogar & Selecione Manualmente os Heróis
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Para não gastar folhas A4 extras, apenas as fichas selecionadas abaixo serão geradas e impressas.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-300 mr-1">Crianças na mesa:</span>
            {[1, 2, 3, 4].map((num) => (
              <button
                key={num}
                onClick={() => {
                  setSelectionHint(false);
                  setPlayersCount(num);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  playersCount === num
                    ? 'bg-amber-500 text-amber-950 border-amber-400 shadow-md'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-600'
                }`}
              >
                {num} {num === 1 ? 'criança' : 'crianças'}
              </button>
            ))}
            <span className="text-[11px] font-mono bg-emerald-950/50 border border-emerald-500/30 text-emerald-300 px-2.5 py-1.5 rounded-xl ml-1">
              {selectedCharacters.length}/{playersCount} fichas · Economia de {Math.max(0, characters.length - selectedCharacters.length)} folha(s)
            </span>
          </div>
        </div>

        {/* Manual Hero Picker Grid */}
        <div className="space-y-2">
          {selectionHint && (
            <div className="p-2.5 rounded-xl bg-amber-950/50 border border-amber-500/50 text-xs text-amber-200">
              Você já selecionou {playersCount} herói(s). Desmarque um card verde abaixo para escolher outro ou aumente o número de crianças acima.
            </div>
          )}
          {selectedCharacters.length === 0 && (
            <div className="p-2.5 rounded-xl bg-rose-950/50 border border-rose-500/50 text-xs text-rose-200 font-semibold">
              Nenhum herói selecionado! Marque abaixo os heróis das crianças participantes para gerar as fichas A4.
            </div>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {characters.map((char) => {
              const isSelected = selectedHeroIds.includes(char.id);
              return (
                <button
                  key={char.id}
                  type="button"
                  onClick={() => {
                    if (!isSelected && selectedHeroIds.length >= playersCount) {
                      setSelectionHint(true);
                      return;
                    }
                    setSelectionHint(false);
                    onToggleHeroSelection(char.id);
                  }}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1 ${
                    isSelected
                      ? 'bg-emerald-950/40 border-emerald-400 text-emerald-100 shadow-md'
                      : 'bg-slate-950/80 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 w-full">
                    <span className="text-[10px] font-bold uppercase tracking-wide truncate text-amber-400">
                      {char.combatPools.melee > 0
                        ? `CAC ${char.combatPools.melee}d6`
                        : char.combatPools.ranged > 0
                        ? `DIST ${char.combatPools.ranged}d6`
                        : `MAG ${char.combatPools.magic}d6`}{' '}
                      · ARM {char.combatPools.armor}d6
                    </span>
                    <span
                      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                        isSelected ? 'bg-emerald-500 text-emerald-950' : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                  </div>
                  <div className="text-xs font-bold truncate">
                    {char.customName?.trim() || char.characterClass}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Matriz Condicional de Materiais */}
        <div className="pt-3 border-t border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-bold text-slate-200">
              2. Geração Condicional de Materiais da Sessão:
            </span>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => setHasExploration(!hasExploration)}
                className={`px-3 py-1 rounded-lg border font-semibold cursor-pointer transition-all ${
                  hasExploration
                    ? 'bg-emerald-950/50 border-emerald-500 text-emerald-300'
                    : 'bg-slate-950 border-slate-700 text-slate-400'
                }`}
              >
                {hasExploration ? '✓ Exploração em Mapa' : '✕ Sem Exploração em Mapa'}
              </button>
              <button
                type="button"
                onClick={() => setHasGridCombat(!hasGridCombat)}
                className={`px-3 py-1 rounded-lg border font-semibold cursor-pointer transition-all ${
                  hasGridCombat
                    ? 'bg-emerald-950/50 border-emerald-500 text-emerald-300'
                    : 'bg-slate-950 border-slate-700 text-slate-400'
                }`}
              >
                {hasGridCombat ? '✓ Combate em Grade' : '✕ Sem Combate em Grade'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-[11px]">
            {[
              {
                name: 'Fichas individuais dos heróis',
                rule: 'Sempre',
                active: shouldIncludeHeroSheets && selectedCharacters.length > 0,
                status: `${selectedCharacters.length} folha(s) A4`
              },
              {
                name: 'Mapa dos encontros',
                rule: 'Apenas os mapas selecionados',
                active: shouldIncludeMaps,
                status: shouldIncludeMaps ? `${printableMaps.length} de ${maps.length} mapa(s)` : 'Nenhum selecionado'
              },
              {
                name: 'Escudo do Mestre',
                rule: 'Informações úteis na sessão',
                active: shouldIncludeGmScreen,
                status: shouldIncludeGmScreen ? 'Incluído' : 'Omitido'
              },
              {
                name: 'Miniaturas dos heróis escolhidos',
                rule: 'Combate em grade',
                active: shouldIncludeHeroMinis,
                status: shouldIncludeHeroMinis ? `${selectedCharacters.length} miniatura(s)` : 'Omitido'
              },
              {
                name: 'Miniaturas dos monstros e chefões',
                rule: 'Conforme os encontros da aventura',
                active: shouldIncludeMonsterMinis,
                status: shouldIncludeMonsterMinis ? `${totalMonsterMinis} miniatura(s)` : 'Omitido'
              },
              {
                name: 'Miniaturas de NPCs',
                rule: 'Apenas se moverem no mapa',
                active: shouldIncludeNpcMinis,
                status: shouldIncludeNpcMinis
                  ? `${relevantMapNpcs.length} NPC(s) no mapa`
                  : 'Omitido (nenhum move no mapa)'
              }
            ].map((item, idx) => (
              <div
                key={idx}
                className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                  item.active
                    ? 'bg-emerald-950/25 border-emerald-500/30 text-emerald-100'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-bold truncate">{item.name}</div>
                  <div className="text-[10px] opacity-75 truncate">{item.rule}</div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded font-mono font-bold text-[10px] shrink-0 ${
                    item.active ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {item.status}
                </span>
              </div>
            ))}
          </div>

          {/* Toggle rápido de NPCs relevantes para o mapa */}
          {npcs.length > 0 && onUpdateNpc && (
            <div className="flex flex-wrap items-center gap-2 text-[11px] pt-1">
              <span className="text-slate-400 font-semibold flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                NPCs com movimentação no mapa (clique para incluir/omitir miniatura):
              </span>
              {npcs.map((npc) => (
                <button
                  key={npc.id}
                  type="button"
                  onClick={() => onUpdateNpc({ ...npc, relevantForMap: !npc.relevantForMap })}
                  className={`px-2.5 py-1 rounded-lg border font-semibold cursor-pointer transition-all ${
                    npc.relevantForMap
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {npc.relevantForMap ? '✓ ' : ''}
                  {npc.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Module Selector Tabs (No Print) */}
      <div className="no-print flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-800 text-xs">
        {[
          { id: 'all', label: 'Tudo (Kit Condicional Hero Kids)' },
          { id: 'guide', label: '1. Roteiro do Mestre' },
          { id: 'characters', label: `2. Fichas (${selectedCharacters.length})` },
          { id: 'maps', label: shouldIncludeMaps ? `3. Mapas (${maps.length})` : '3. Mapas (Omitido)' },
          { id: 'cards', label: '4. Cartões (Poções & Habilidades)' },
          { id: 'bestiary', label: '5. Monstros & NPCs' },
          { id: 'rules', label: '6. Escudo do Mestre' },
          { id: 'tokens', label: '7. Marcadores de Dano' },
          { id: 'miniatures', label: shouldIncludeAnyMinis ? '8. Miniaturas Recortáveis' : '8. Miniaturas (Omitido)' },
          { id: 'diary', label: '9. Diário Presencial' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveSection(tab.id as typeof activeSection)}
            className={`px-4 py-2 rounded-xl font-bold whitespace-nowrap transition-all border ${
              activeSection === tab.id
                ? 'bg-amber-500 text-amber-950 border-amber-400 shadow-md'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Checklist de Validação Presencial (No Print) */}
      <div className="no-print p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 text-xs text-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <CheckSquare className="w-4 h-4" />
          </div>
          <div>
            <strong className="block text-emerald-100 text-sm">Regras 100% Hero Kids v3.1 (Build 121) Presenciais</strong>
            <span>Ataque vs Armadura (maior dado vence, empate acerta). 3 caixas (Machucado e Ferido sem penalidade; 3º golpe Nocauteia). Poção restaura saúde completa!</span>
          </div>
        </div>
        <div className="text-[11px] font-mono bg-black/30 px-3 py-1.5 rounded-lg border border-emerald-500/20 shrink-0">
          {isPreparingPrint ? 'Preparando arquivo A4...' : `Pronto para imprimir: ${selectedCharacters.length} ficha(s) selecionada(s)`}
        </div>
      </div>

      {/* =========================================================================
          PRINTABLE DOCUMENT CONTAINER (Visible on Screen & Formatted for Print)
          ========================================================================= */}
      <div ref={printableContainerRef} id="printable-adventure-document" className="space-y-12 print:space-y-8">

        {/* -------------------------------------------------------------
            1. LIVRO COMPLETO DO MESTRE / ROTEIRO DE SESSÕES
            ------------------------------------------------------------- */}
        {(activeSection === 'all' || activeSection === 'guide') && (
          <section className="bg-white text-slate-900 rounded-3xl p-8 sm:p-12 shadow-xl border border-slate-300 print:border-none print:shadow-none print:p-0 page-break">
            <div className="border-b-2 border-slate-900 pb-4 mb-6 flex justify-between items-end">
              <div>
                <span className="text-xs uppercase font-extrabold tracking-widest text-amber-800">
                  Hero Kids · Aventura Oficial para Mesa Presencial
                </span>
                <h2 className="text-3xl font-black font-display text-slate-950 mt-1">
                  Guia do Mestre: {campaign.name}
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Tema: {campaign.theme} · 1 adulto Mestre + 1 a 4 crianças de 8 a 12 anos · Sistema Hero Kids
                </p>
              </div>
              <div className="text-right text-xs text-slate-500">
                <span>Duração: 3 Sessões de ~2h30 a 3h</span>
              </div>
            </div>

            {/* Synopsis & World */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6 text-xs leading-relaxed">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <h3 className="font-bold text-sm text-slate-950 mb-1">Contexto & Sinopse</h3>
                <p className="text-slate-700">{campaign.synopsis}</p>
                <p className="text-slate-600 mt-2 italic">{campaign.worldContext}</p>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <h3 className="font-bold text-sm text-slate-950">Objetivo & Antagonista</h3>
                <p className="text-slate-700"><strong>Objetivo:</strong> {campaign.playersGoal}</p>
                <p className="text-slate-700"><strong>Antagonista:</strong> {campaign.villain.name} - {campaign.villain.appearance}</p>
                <div className="p-2 bg-emerald-50 border border-emerald-300 rounded text-emerald-900">
                  <strong>Caminho da Redenção / Solução Hero Kids:</strong> {campaign.villain.redemptionOrDefeat}
                </div>
              </div>
            </div>

            {/* Sessions Detail for the GM */}
            <div className="space-y-6 mt-8">
              <h3 className="text-lg font-black border-b border-slate-300 pb-2 text-slate-900">
                Roteiro das 3 Sessões de Hero Kids
              </h3>

              {campaign.sessions.map((sess) => (
                <div key={sess.sessionNumber} className="border border-slate-300 rounded-2xl p-5 avoid-break space-y-3 bg-slate-50/50">
                  <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                    <h4 className="font-bold text-base text-slate-950">
                      Sessão {sess.sessionNumber}: {sess.title}
                    </h4>
                    <span className="text-xs font-mono font-bold bg-slate-200 px-2.5 py-1 rounded">
                      Meta: {sess.narrativeGoal}
                    </span>
                  </div>

                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-950 italic">
                    <strong>Cena de Abertura (Leia em voz alta para as crianças):</strong>
                    <p className="mt-1">"{sess.openingScene}"</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div>
                      <strong className="block text-slate-900 mb-1">Eventos & Exploração:</strong>
                      <ul className="list-disc pl-4 space-y-1 text-slate-700">
                        {sess.mainEvents.map((evt, i) => (
                          <li key={i}>{evt}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <strong className="block text-slate-900 mb-1">Encontros & Desafios Hero Kids:</strong>
                      <div className="space-y-1 text-slate-700 font-mono text-[11px]">
                        {sess.d6Challenges.map((chk, i) => (
                          <div key={i} className="p-1.5 bg-white border border-slate-200 rounded">
                            ⚔️ {chk}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <strong className="block text-slate-900 mb-1">NPCs & Recompensas:</strong>
                      <p className="text-slate-700"><strong>NPCs:</strong> {sess.keyNpcs.join(', ')}</p>
                      <p className="text-slate-700 mt-1"><strong>Recompensas:</strong> {sess.rewards.join(', ')}</p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200 text-xs flex justify-between text-slate-600">
                    <span><strong>Tempo de Sessão:</strong> {sess.timeBreakdown}</span>
                    <span className="italic">Gancho de Encerramento: "{sess.closingHook}"</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* -------------------------------------------------------------
            2. FICHAS INDIVIDUAIS HERO KIDS v3.1 (SEMPRE — APENAS OS HERÓIS SELECIONADOS)
            ------------------------------------------------------------- */}
        {(activeSection === 'all' || activeSection === 'characters') && (
          <div className="space-y-8">
            {selectedCharacters.length === 0 ? (
              <div className="no-print p-8 rounded-3xl bg-slate-900 border border-rose-500/40 text-center text-sm text-rose-200">
                Selecione pelo menos 1 herói no painel acima para visualizar e imprimir suas fichas individuais A4.
              </div>
            ) : (
              selectedCharacters.map((char) => (
              <section
                key={char.id}
                className="bg-white text-slate-900 rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-300 print:border-none print:shadow-none print:p-0 page-break flex flex-col justify-between"
                style={{ minHeight: '265mm' }}
              >
                {/* METADE SUPERIOR: Dados Completos, Atributos, Ações e Caixas de Saúde */}
                <div className="space-y-3">
                  {/* Cabeçalho Econômico em Tinta + Nome Editável/Escrevível + Caixas de Saúde */}
                  <div className="border-b-2 border-slate-900 pb-2.5 flex flex-col sm:flex-row justify-between items-start gap-3">
                    <div className="flex-1 w-full">
                      <div className="flex items-center justify-between text-[10px] uppercase font-bold tracking-wider text-slate-600">
                        <span>Hero Kids v3.1 · Ficha Individual de Personagem</span>
                        <span>Movimento: <strong>{char.movement || 4} casas</strong></span>
                      </div>

                      <div className="mt-1.5 flex items-baseline gap-2">
                        <span className="text-xs font-extrabold uppercase text-slate-800 shrink-0">
                          Nome do personagem:
                        </span>
                        {char.customName?.trim() ? (
                          <span className="text-xl font-black font-display text-slate-950 border-b-2 border-slate-900 flex-1 pb-0.5">
                            {char.customName.trim()}
                          </span>
                        ) : (
                          <span className="border-b-2 border-slate-800 flex-1 h-5 inline-block" />
                        )}
                      </div>

                      <div className="text-xs font-semibold text-slate-800 mt-1.5 flex flex-wrap gap-x-3">
                        <span><strong>Raça / Espécie:</strong> {char.species}</span>
                        <span>·</span>
                        <span><strong>Classe:</strong> {char.characterClass}</span>
                      </div>
                    </div>

                    {/* As 3 Caixas de Saúde Oficiais Hero Kids v3.1 (Machucado / Ferido / Nocauteado) */}
                    <div className="border-2 border-slate-900 rounded-xl p-2 bg-white text-center shrink-0">
                      <span className="text-[9px] font-black uppercase text-slate-900 block mb-1">
                        Caixas de Saúde (2 golpes sem penalidade · 3º Nocauteia):
                      </span>
                      <div className="flex gap-1.5 justify-center">
                        <div className="border-2 border-slate-800 rounded-lg px-2 py-1 bg-white min-w-[66px] text-center">
                          <span className="text-xs font-black text-slate-900 block">☐ 1</span>
                          <span className="text-[9px] font-bold text-slate-900 block">Machucado</span>
                          <span className="text-[7px] text-slate-600 block">(Sem pen.)</span>
                        </div>
                        <div className="border-2 border-slate-800 rounded-lg px-2 py-1 bg-white min-w-[66px] text-center">
                          <span className="text-xs font-black text-slate-900 block">☐ 2</span>
                          <span className="text-[9px] font-bold text-slate-900 block">Ferido</span>
                          <span className="text-[7px] text-slate-600 block">(Sem pen.)</span>
                        </div>
                        <div className="border-2 border-slate-900 rounded-lg px-2 py-1 bg-slate-100 min-w-[66px] text-center">
                          <span className="text-xs font-black text-slate-950 block">☐ 3</span>
                          <span className="text-[9px] font-bold text-slate-950 block">Nocauteado</span>
                          <span className="text-[7px] text-slate-700 block">(KO)</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 4 Conjuntos de Dados Oficiais (Econômico em Tinta) */}
                  <div className="grid grid-cols-4 gap-2">
                    <div className="border-2 border-slate-800 rounded-xl p-2 text-center bg-white">
                      <span className="text-[10px] font-black text-slate-900 block">CORPO A CORPO</span>
                      <span className="text-2xl font-black font-mono text-slate-950 block leading-tight">
                        {char.combatPools?.melee || 0}d6
                      </span>
                      <span className="text-[8px] text-slate-600 block">Força · Adjacente (+1d6 caído)</span>
                    </div>

                    <div className="border-2 border-slate-800 rounded-xl p-2 text-center bg-white">
                      <span className="text-[10px] font-black text-slate-900 block">À DISTÂNCIA</span>
                      <span className="text-2xl font-black font-mono text-slate-950 block leading-tight">
                        {char.combatPools?.ranged || 0}d6
                      </span>
                      <span className="text-[8px] text-slate-600 block">Destreza · 6 casas (-1d6 adj.)</span>
                    </div>

                    <div className="border-2 border-slate-800 rounded-xl p-2 text-center bg-white">
                      <span className="text-[10px] font-black text-slate-900 block">MAGIA</span>
                      <span className="text-2xl font-black font-mono text-slate-950 block leading-tight">
                        {char.combatPools?.magic || 0}d6
                      </span>
                      <span className="text-[8px] text-slate-600 block">Inteligência · Até 4 casas</span>
                    </div>

                    <div className="border-2 border-slate-800 rounded-xl p-2 text-center bg-white">
                      <span className="text-[10px] font-black text-slate-900 block">ARMADURA</span>
                      <span className="text-2xl font-black font-mono text-slate-950 block leading-tight">
                        {char.combatPools?.armor || 1}d6
                      </span>
                      <span className="text-[8px] text-slate-600 block">Defesa contra ataques</span>
                    </div>
                  </div>

                  {/* Ações, Habilidades, Inventário e Personalidade */}
                  <div className="grid grid-cols-2 gap-3 text-[11px]">
                    <div className="border border-slate-400 rounded-xl p-2.5 bg-white space-y-1.5">
                      <div>
                        <strong className="text-slate-950 font-extrabold block">⚔️ Ataque Normal:</strong>
                        <p className="text-slate-800 leading-snug">{char.normalAction}</p>
                      </div>
                      <div className="pt-1 border-t border-slate-200">
                        <strong className="text-slate-950 font-extrabold block">
                          ⚡ Ação Especial — {char.specialAction?.name}:
                        </strong>
                        <p className="text-slate-800 leading-snug">{char.specialAction?.description}</p>
                      </div>
                      <div className="pt-1 border-t border-slate-200">
                        <strong className="text-slate-950 font-extrabold block">
                          🛡️ Habilidade Bônus — {char.bonusAbility?.name}:
                        </strong>
                        <p className="text-slate-800 leading-snug">{char.bonusAbility?.description}</p>
                      </div>
                    </div>

                    <div className="border border-slate-400 rounded-xl p-2.5 bg-white space-y-1.5">
                      <div>
                        <strong className="text-slate-950 font-extrabold block">
                          📜 Habilidades (+1 dado em Testes):
                        </strong>
                        <p className="text-slate-800 font-semibold">
                          {(char.skills || []).join(' · ')}
                        </p>
                        <span className="text-[9px] text-slate-600 block">
                          Teste: 1 base + Característica + 1 Habilidade/Item (Fácil 4 / Normal 5 / Difícil 6)
                        </span>
                      </div>

                      <div className="pt-1 border-t border-slate-200">
                        <strong className="text-slate-950 font-extrabold block">
                          🎒 Inventário (Poção = Saúde Completa):
                        </strong>
                        <div className="grid grid-cols-1 gap-0.5 mt-0.5 text-[10px]">
                          {[...(char.weapons || []), ...(char.equipment || [])].map((item, idx) => (
                            <div key={idx} className="text-slate-800">
                              ☐ {item}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="pt-1 border-t border-slate-200 text-[10px] text-slate-700">
                        <strong>Personalidade / Fraqueza:</strong> {char.personality} {char.weaknessOrQuirk}
                      </div>
                    </div>
                  </div>
                </div>

                {/* METADE INFERIOR DA PÁGINA A4: Grande Área Branca de Desenho + Linhas de Anotações */}
                <div className="mt-4 flex-1 flex flex-col justify-between gap-3">
                  {/* Área Grande de Desenho (metade inferior da página) */}
                  <div className="border-2 border-dashed border-slate-500 rounded-2xl p-3 bg-white flex-1 min-h-[250px] flex flex-col justify-between">
                    <div className="flex items-center justify-between text-xs font-extrabold text-slate-800">
                      <span>🎨 Desenhe o seu Herói aqui!</span>
                      <span className="text-[10px] font-normal text-slate-500">
                        Dica visual: {char.appearance}
                      </span>
                    </div>
                    <div className="flex-1" />
                    <div className="text-[9px] text-slate-400 text-center">
                      Espaço livre para lápis de cor, capa, escudo, mascote ou símbolo do herói
                    </div>
                  </div>

                  {/* Espaço Pautado para Anotações, Descobertas e Itens Adquiridos */}
                  <div className="border border-slate-400 rounded-xl p-3 bg-white">
                    <strong className="text-xs font-extrabold text-slate-900 block mb-1.5">
                      📝 Anotações, Descobertas & Itens Adquiridos:
                    </strong>
                    {char.notes?.trim() ? (
                      <p className="text-xs text-slate-800 whitespace-pre-wrap leading-relaxed min-h-[68px]">
                        {char.notes}
                      </p>
                    ) : (
                      <div className="space-y-4 pt-2">
                        <div className="border-b border-slate-400" />
                        <div className="border-b border-slate-400" />
                        <div className="border-b border-slate-400" />
                        <div className="border-b border-slate-400" />
                      </div>
                    )}
                  </div>
                </div>
              </section>
              ))
            )}
          </div>
        )}

        {/* -------------------------------------------------------------
            3. MAPAS DA AVENTURA (SOMENTE MAPAS SELECIONADOS)
            ------------------------------------------------------------- */}
        {((activeSection === 'all' && shouldIncludeMaps) || activeSection === 'maps') && (
          <div className="space-y-8">
            {/* Action & Selection Bar for Maps (No Print) */}
            <div className="no-print space-y-4 p-4 sm:p-5 bg-amber-950/30 border border-amber-500/40 rounded-2xl">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Map className="w-5 h-5 text-amber-400 shrink-0" />
                  <div>
                    <strong className="block text-amber-200 text-sm">
                      Mapas Selecionados para Impressão ({printableMaps.length} de {maps.length})
                    </strong>
                    <span className="text-xs text-amber-300/80">
                      O Kit A4 imprime exclusivamente os mapas marcados abaixo, preservando proporção original e grade legível.
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {onSelectCampaignPrintMaps && (
                    <button
                      type="button"
                      onClick={() => onSelectCampaignPrintMaps(campaign.id || campaign.name)}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold rounded-xl cursor-pointer"
                    >
                      Selecionar todos desta aventura
                    </button>
                  )}
                  {onClearPrintMaps && printableMaps.length > 0 && (
                    <button
                      type="button"
                      onClick={onClearPrintMaps}
                      className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700 text-xs font-semibold rounded-xl cursor-pointer"
                    >
                      Desmarcar todos
                    </button>
                  )}
                  {onOpenGenerateMapModal && (
                    <button
                      type="button"
                      onClick={onOpenGenerateMapModal}
                      className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-amber-950 font-bold text-xs rounded-xl flex items-center gap-2 cursor-pointer shadow-md transition-all shrink-0"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Gerar Mais 1 Mapa com IA</span>
                    </button>
                  )}
                </div>
              </div>

              {onTogglePrintMap && maps.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-2 border-t border-amber-500/20">
                  {maps.map((m) => {
                    const isChecked = effectiveSelectedMapIds.includes(m.id);
                    const isMain = m.id === mainMapId;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => onTogglePrintMap(m.id)}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                          isChecked
                            ? 'bg-emerald-950/40 border-emerald-400 text-emerald-100'
                            : 'bg-slate-950/80 border-slate-800 text-slate-400 hover:border-slate-600'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-[10px] font-bold uppercase text-amber-400 truncate">
                            {m.type === 'tactical_grid' ? 'Grade Tática' : 'Regional'}
                            {isMain ? ' · Principal' : ''} · {m.campaignName || campaign.name}
                          </div>
                          <div className="text-xs font-bold truncate">{m.title}</div>
                        </div>
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                            isChecked ? 'bg-emerald-500 text-emerald-950' : 'bg-slate-800 text-slate-500'
                          }`}
                        >
                          {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {printableMaps.length === 0 ? (
              <div className="no-print p-6 rounded-2xl bg-slate-900 border border-slate-800 text-center text-xs text-slate-300">
                Nenhum mapa está selecionado para impressão. Marque um ou mais mapas acima (ou na aba Mapa) para incluí-los no PDF/A4.
              </div>
            ) : (
              printableMaps.map((mapItem, idx) => (
                <section key={mapItem.id || idx} className="bg-white text-slate-900 rounded-3xl p-8 sm:p-12 shadow-xl border border-slate-300 print:border-none print:shadow-none print:p-0 page-break">
                  <div className="border-b-2 border-slate-900 pb-3 mb-6 flex justify-between items-end gap-4">
                    <div>
                      <span className="text-xs uppercase font-extrabold tracking-widest text-amber-800">
                        {mapItem.type === 'tactical_grid'
                          ? 'Mapa Tático Hero Kids Oficial · Grade de Combate (4 Casas de Movimento)'
                          : 'Cartografia de Exploração Regional'} · Aventura: {mapItem.campaignName || campaign.name}
                      </span>
                      <h2 className="text-3xl font-black font-display text-slate-950">
                        {mapItem.title}
                      </h2>
                      <p className="text-xs text-slate-600 mt-1">
                        {mapItem.subtitle || mapItem.description}
                      </p>
                    </div>
                    <div className="text-right text-xs text-slate-500 font-mono shrink-0">
                      Mapa {idx + 1} de {printableMaps.length}
                    </div>
                  </div>

                  {/* Map Image container (preserves aspect ratio and grid legibility) */}
                  <div className="rounded-2xl overflow-hidden border-2 border-slate-900 mb-6 relative bg-slate-950 shadow-md avoid-break">
                    <img
                      src={mapItem.imageUrl}
                      alt={mapItem.title}
                      className="w-full h-auto max-h-[165mm] object-contain mx-auto block"
                      onError={(e) => {
                        if (!e.currentTarget.src.includes('/src/assets/images/')) {
                          const fallbackPath = mapItem.imageUrl.replace('/images/', '/src/assets/images/');
                          e.currentTarget.src = fallbackPath;
                        }
                      }}
                    />
                  </div>

                  {/* Tactical Rules Banner for Grid Battlemaps */}
                  {mapItem.type === 'tactical_grid' && (
                    <div className="p-4 mb-4 rounded-xl bg-amber-50 border-2 border-amber-300 text-xs text-amber-950 space-y-1.5 avoid-break">
                      <strong className="block text-sm font-black text-amber-950 flex items-center gap-1.5">
                        Regras Oficiais de Movimentação na Grade Hero Kids v3.1:
                      </strong>
                      <ul className="list-disc pl-4 space-y-1 text-[11px] text-amber-900 leading-relaxed">
                        <li><strong>Movimento Padrão:</strong> Todo herói move até <strong>4 casas</strong> por turno (Ladino com <em>Ágil</em> move <strong>5 casas</strong> e ignora obstáculos, inimigos e aliados). Terreno difícil custa 2 casas.</li>
                        <li><strong>Corpo a Corpo:</strong> Alvo adjacente (inclusive diagonal). Ganha +1 dado extra contra alvos Caídos.</li>
                        <li><strong>À Distância:</strong> Até <strong>6 casas</strong> em linha de visão livre (sofre <strong>-1 dado</strong> contra alvos adjacentes).</li>
                        <li><strong>Magia:</strong> Até <strong>4 casas</strong> em linha de visão livre (obstáculos bloqueiam visão ou dão Cobertura).</li>
                      </ul>
                    </div>
                  )}

                  {/* Grid Legend & Points of Interest */}
                  {mapItem.gridLegend && mapItem.gridLegend.length > 0 && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs avoid-break">
                      {mapItem.gridLegend.map((item, lIdx) => (
                        <div key={lIdx} className="p-3 border border-slate-200 rounded-xl bg-slate-50 space-y-1">
                          <strong className="block text-slate-900">{item.location}</strong>
                          <p className="text-slate-600 text-[11px] leading-relaxed">{item.description}</p>
                          {item.d6Rule && (
                            <span className="inline-block mt-1 text-[10px] font-mono font-bold bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded border border-amber-300">
                              {item.d6Rule}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              ))
            )}
          </div>
        )}

        {/* -------------------------------------------------------------
            4. CARTÕES RECORTÁVEIS HERO KIDS (POÇÕES, HABILIDADES & ITENS)
            ------------------------------------------------------------- */}
        {(activeSection === 'all' || activeSection === 'cards') && (
          <section className="bg-white text-slate-900 rounded-3xl p-8 sm:p-12 shadow-xl border border-slate-300 print:border-none print:shadow-none print:p-0 page-break">
            <div className="border-b-2 border-slate-900 pb-3 mb-6 flex justify-between items-end">
              <div>
                <span className="text-xs uppercase font-extrabold tracking-widest text-amber-800">
                  Cartões Recortáveis Hero Kids · Poções de Cura, Habilidades & Tesouros
                </span>
                <h2 className="text-3xl font-black font-display text-slate-950">
                  Cartões Colecionáveis (Linhas Pontilhadas)
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Recorte nas linhas pontilhadas ✂️ e entregue na mão de cada criança!
                </p>
              </div>
            </div>

            {/* Grid of cut-out cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {cards.map((c) => (
                <div
                  key={c.id}
                  className="cutout-card p-4 rounded-xl border-2 border-dashed border-slate-400 bg-slate-50/70 flex flex-col justify-between text-xs min-h-[200px]"
                >
                  <div>
                    <div className="flex justify-between items-center text-[10px] uppercase font-bold text-slate-500 mb-1">
                      <span>{c.type === 'item' ? '🧪 ITEM / POÇÃO' : c.type === 'ability' ? '⚡ HABILIDADE HERO KIDS' : '📜 PISTA'}</span>
                      <Scissors className="w-3.5 h-3.5 text-slate-400" />
                    </div>
                    <h4 className="font-extrabold text-sm text-slate-950 mb-0.5">{c.title}</h4>
                    <span className="text-[11px] font-semibold text-amber-800 block mb-2">{c.subtitle}</span>
                    <p className="text-slate-700 leading-relaxed text-[11px]">{c.description}</p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-300 text-[10px] space-y-1">
                    {c.rulesD6 && (
                      <div className="font-mono font-bold text-slate-900 bg-white p-1 rounded border border-slate-200">
                        Regra Hero Kids: {c.rulesD6}
                      </div>
                    )}
                    {c.quoteOrHint && (
                      <div className="italic text-slate-500">"{c.quoteOrHint}"</div>
                    )}
                  </div>
                </div>
              ))}

              {/* Poção de Cura Extra Card */}
              <div className="cutout-card p-4 rounded-xl border-2 border-dashed border-rose-400 bg-rose-50 flex flex-col justify-between text-xs min-h-[200px]">
                <div>
                  <div className="flex justify-between items-center text-[10px] uppercase font-bold text-rose-800 mb-1">
                    <span>🧪 POÇÃO DE CURA OFICIAL</span>
                    <Scissors className="w-3.5 h-3.5 text-rose-400" />
                  </div>
                  <h4 className="font-extrabold text-sm text-rose-950 mb-0.5">Poção de Cura (Saúde Completa)</h4>
                  <span className="text-[11px] font-semibold text-rose-800 block mb-2">Item Consumível Oficial v3.1</span>
                  <p className="text-slate-700 leading-relaxed text-[11px]">
                    Frasco brilhante para beber ou entregar a um aliado adjacente gastando 1 ação.
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-rose-300 text-[10px]">
                  <div className="font-mono font-bold text-rose-950 bg-white p-1 rounded border border-rose-300">
                    Regra Oficial: Restaura o herói à SAÚDE COMPLETA (remove todos os danos, inclusive Nocauteado!).
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* -------------------------------------------------------------
            5. MONSTROS E NPCS (FICHAS DE MESA DO MESTRE)
            ------------------------------------------------------------- */}
        {(activeSection === 'all' || activeSection === 'bestiary') && (
          <section className="bg-white text-slate-900 rounded-3xl p-8 sm:p-12 shadow-xl border border-slate-300 print:border-none print:shadow-none print:p-0 page-break">
            <div className="border-b-2 border-slate-900 pb-3 mb-6 flex justify-between items-end">
              <div>
                <span className="text-xs uppercase font-extrabold tracking-widest text-amber-800">
                  Cartões de Mesa do Mestre · Sistema Hero Kids Oficial
                </span>
                <h2 className="text-3xl font-black font-display text-slate-950">
                  Monstros e NPCs de Eldoria
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Mantenha estas folhas ao lado do escudo para conduzir os encontros e combates.
                </p>
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="font-extrabold text-base border-b border-slate-300 pb-1 text-slate-950">
                NPCs Principais (Interpretação e Segredos)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                {npcs.map(npc => (
                  <div key={npc.id} className="border border-slate-300 rounded-xl p-4 bg-slate-50 space-y-2 avoid-break">
                    <div className="flex justify-between items-start">
                      <h4 className="font-bold text-sm text-slate-950">{npc.name}</h4>
                      <span className="text-[10px] bg-slate-200 px-2 py-0.5 rounded font-mono">{npc.role}</span>
                    </div>
                    <div className="p-2 bg-amber-50 border border-amber-200 rounded text-amber-950 italic text-[11px]">
                      <strong>Voz do Mestre:</strong> "{npc.speechStyle}"
                    </div>
                    <p className="text-slate-700">{npc.appearance}</p>
                    <div className="text-slate-600 text-[11px]">
                      <strong>Segredo:</strong> {npc.hiddenSecret}
                    </div>
                  </div>
                ))}
              </div>

              <h3 className="font-extrabold text-base border-b border-slate-300 pb-1 text-slate-950 mt-8">
                Monstros Oficiais Hero Kids (Lacaios, Comuns e Chefes)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {creatures.map(c => (
                  <div key={c.id} className="border border-slate-300 rounded-xl p-4 bg-slate-50 space-y-2 avoid-break">
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="font-bold text-sm text-slate-950">{c.name}</h4>
                        <span className="text-[10px] text-slate-600">{c.monsterType} · Mov: {c.movement || 4}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-mono text-rose-700 font-bold block">{c.hp} Caixa{c.hp > 1 ? 's' : ''} de Dano</span>
                        <span className="text-[10px] text-slate-600">Armadura: {c.combatPools?.armor || 1}d6</span>
                      </div>
                    </div>
                    
                    {/* Pools */}
                    <div className="p-2 bg-slate-100 rounded border border-slate-200 font-mono text-[11px] flex justify-between">
                      <span>Corpo a Corpo: {c.combatPools?.melee || 0}d6</span>
                      <span>Distância: {c.combatPools?.ranged || 0}d6</span>
                      <span>Magia: {c.combatPools?.magic || 0}d6</span>
                    </div>

                    <div className="p-2 bg-rose-50 border border-rose-200 rounded text-rose-950 text-[11px]">
                      <strong>Ataque:</strong> {c.normalAttack}
                    </div>
                    {c.specialAction && (
                      <div className="text-[11px] text-slate-700">
                        <strong>Ação Especial:</strong> {c.specialAction}
                      </div>
                    )}
                    <div className="p-2 bg-emerald-50 border border-emerald-300 rounded text-emerald-950 text-[11px]">
                      <strong>🕊️ Solução Pacífica:</strong> {c.peacefulSolutions.join(' | ')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* -------------------------------------------------------------
            6. ESCUDO DO MESTRE HERO KIDS v3.1 (QUANDO HOUVER INFORMAÇÕES ÚTEIS)
            ------------------------------------------------------------- */}
        {((activeSection === 'all' && shouldIncludeGmScreen) || activeSection === 'rules') && (
          <section className="bg-white text-slate-900 rounded-3xl p-8 sm:p-12 shadow-xl border border-slate-300 print:border-none print:shadow-none print:p-0 page-break">
            <div className="border-b-2 border-slate-900 pb-3 mb-6 flex justify-between items-end">
              <div>
                <span className="text-xs uppercase font-extrabold tracking-widest text-amber-800">
                  Escudo do Mestre Hero Kids · Manual v3.1 (Build 121)
                </span>
                <h2 className="text-3xl font-black font-display text-slate-950">
                  Tabela Rápida de Resolução Hero Kids
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Mantenha colado no escudo do mestre para consultar em segundos na mesa presencial!
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
              {/* Resolução de Combate */}
              <div className="border-2 border-slate-900 rounded-2xl p-4 bg-white space-y-3">
                <h3 className="font-bold text-sm text-slate-950 flex items-center gap-1.5">
                  ⚔️ Combate, Alcances & Modificadores
                </h3>
                <div className="space-y-2 text-[11px] text-slate-700">
                  <div className="p-2 bg-slate-50 border border-slate-200 rounded-xl">
                    <strong className="block text-slate-950">1. Maior Dado Vence (Empate Acerta!)</strong>
                    Atacante rola Ataque vs Armadura do defensor. Maior dado igual ou superior acerta e causa <strong>1 de dano</strong>.
                  </div>
                  <div className="p-2 bg-slate-50 border border-slate-200 rounded-xl">
                    <strong className="block text-slate-950">2. Alcances Oficiais</strong>
                    • Corpo a Corpo: adjacente<br />
                    • À Distância: até 6 casas (-1d6 adjacente)<br />
                    • Magia: até 4 casas
                  </div>
                  <div className="p-2 bg-slate-50 border border-slate-200 rounded-xl">
                    <strong className="block text-slate-950">3. Condição Caído</strong>
                    Caído sofre <strong>-1 dado</strong> até gastar movimento para levantar. Ataque Corpo a Corpo contra alvo caído ganha <strong>+1 dado</strong>.
                  </div>
                </div>
              </div>

              {/* Caixas de Saúde e Cura */}
              <div className="border-2 border-slate-900 rounded-2xl p-4 bg-white space-y-3">
                <h3 className="font-bold text-sm text-slate-950 flex items-center gap-1.5">
                  ❤️ Caixas de Saúde & Cura (v3.1)
                </h3>
                <div className="space-y-2 text-[11px] text-slate-700">
                  <div className="p-2 bg-slate-50 border border-slate-200 rounded-xl">
                    <strong className="block text-slate-950">Heróis (3 Caixas — Sem Penalidade):</strong>
                    1º golpe: <strong>Machucado</strong> (sem penalidade)<br />
                    2º golpe: <strong>Ferido</strong> (sem penalidade)<br />
                    3º golpe: <strong>Nocauteado</strong> (KO)
                  </div>
                  <div className="p-2 bg-slate-50 border border-slate-200 rounded-xl">
                    <strong className="block text-slate-950">Monstros (p. 15):</strong>
                    Fraco (1: KO) · Normal (2: Ferido, KO)<br />
                    Forte (3: Machucado, Ferido, KO)<br />
                    Chefão (4: Arranhado, Machucado, Ferido, KO)
                  </div>
                  <div className="p-2 bg-rose-50 border border-rose-200 rounded-xl">
                    <strong className="block text-rose-950">Cura Oficial:</strong>
                    <strong>Poção de Cura:</strong> restaura SAÚDE COMPLETA.<br />
                    <strong>Toque de Cura / Descanso Curto:</strong> remove 1 dano.
                  </div>
                </div>
              </div>

              {/* Testes de Habilidade e Movimento */}
              <div className="border-2 border-slate-900 rounded-2xl p-4 bg-white space-y-2">
                <h3 className="font-bold text-sm text-slate-950">
                  📜 Testes de Habilidade & Movimento
                </h3>
                <ul className="space-y-1.5 text-slate-700 text-[11px]">
                  <li><strong>Movimento:</strong> 4 casas (Ladino/Ágil = 5 casas ignorando obstáculos e pessoas).</li>
                  <li><strong>Fórmula de Teste de Habilidade:</strong> 1 dado base + Característica relevante + 1 se tiver Habilidade ou Item relevante.</li>
                  <li><strong>Dificuldades Oficiais:</strong> Fácil = 4 · Normal = 5 · Difícil = 6 (no maior dado).</li>
                  <li><strong>Habilidades:</strong> Atletismo (Força); Acrobacia, Artesanato, Furtividade (Destreza); Intuição, Conhecimento, Monstros, Percepção, Persuasão, Rastreamento (Inteligência).</li>
                </ul>
              </div>
            </div>
          </section>
        )}

        {/* -------------------------------------------------------------
            7. MARCADORES RECORTÁVEIS OFICIAIS HERO KIDS v3.1
            ------------------------------------------------------------- */}
        {((activeSection === 'all' && hasGridCombat) || activeSection === 'tokens') && (
          <section className="bg-white text-slate-900 rounded-3xl p-8 sm:p-12 shadow-xl border border-slate-300 print:border-none print:shadow-none print:p-0 page-break">
            <div className="border-b-2 border-slate-900 pb-3 mb-6 flex justify-between items-end">
              <div>
                <span className="text-xs uppercase font-extrabold tracking-widest text-amber-800">
                  Marcadores Físicos de Mesa Hero Kids v3.1
                </span>
                <h2 className="text-3xl font-black font-display text-slate-950">
                  Tokens de Dano, Caído e Poções
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Recorte estes marcadores ✂️ para colocar sobre a ficha ou miniatura dos heróis e monstros!
                </p>
              </div>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-6 gap-3 text-center my-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={`dmg-${i}`}
                  className="cutout-card p-3 rounded-2xl border-2 border-dashed border-rose-400 bg-white flex flex-col items-center justify-center space-y-1"
                >
                  <span className="text-2xl text-rose-600">♥</span>
                  <span className="text-[10px] font-bold text-rose-900 font-mono">1 Dano</span>
                  <span className="text-[8px] text-slate-500">✂️ recortar</span>
                </div>
              ))}
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={`prone-${i}`}
                  className="cutout-card p-3 rounded-2xl border-2 border-dashed border-amber-500 bg-white flex flex-col items-center justify-center space-y-1"
                >
                  <span className="text-2xl text-amber-600">⬇️</span>
                  <span className="text-[10px] font-bold text-amber-900 font-mono">-1 Dado</span>
                  <span className="text-[8px] text-slate-600">Caído (Derrubado)</span>
                </div>
              ))}
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={`potion-${i}`}
                  className="cutout-card p-3 rounded-2xl border-2 border-dashed border-emerald-500 bg-white flex flex-col items-center justify-center space-y-1"
                >
                  <span className="text-2xl text-emerald-600">🧪</span>
                  <span className="text-[10px] font-bold text-emerald-900 font-mono">Poção de Cura</span>
                  <span className="text-[8px] text-slate-600">Saúde Completa</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* -------------------------------------------------------------
            8. MINIATURAS RECORTÁVEIS (DOBRAR EM TENDA) — CONDICIONAL
            ------------------------------------------------------------- */}
        {((activeSection === 'all' && shouldIncludeAnyMinis) || activeSection === 'miniatures') && (
          <section className="bg-white text-slate-900 rounded-3xl p-8 sm:p-12 shadow-xl border border-slate-300 print:border-none print:shadow-none print:p-0 page-break">
            <div className="border-b-2 border-slate-900 pb-3 mb-6 flex justify-between items-end">
              <div>
                <span className="text-xs uppercase font-extrabold tracking-widest text-amber-800">
                  Miniaturas de Papel Dobráveis Hero Kids · Econômico em Tinta
                </span>
                <h2 className="text-3xl font-black font-display text-slate-950">
                  Miniaturas para Grade Tática (Recortar &amp; Dobrar)
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Recorte na linha pontilhada ✂️, dobre ao meio para formar uma tenda em pé e dobre as abas da base!
                </p>
              </div>
              <div className="text-right text-xs font-mono text-slate-600">
                Mesa de {playersCount} criança{playersCount > 1 ? 's' : ''}
              </div>
            </div>

            {!shouldIncludeAnyMinis ? (
              <div className="p-6 rounded-2xl border-2 border-dashed border-slate-300 text-center text-xs text-slate-600">
                Nenhuma miniatura necessária: ative &quot;Combate em Grade&quot; ou marque NPCs que se movem no mapa para gerar miniaturas.
              </div>
            ) : (
              <div className="space-y-8">
                {/* 8A. Miniaturas dos Heróis Escolhidos (somente se houver combate em grade) */}
                {shouldIncludeHeroMinis && (
                  <div className="space-y-3">
                    <h3 className="font-extrabold text-sm border-b border-slate-300 pb-1 text-slate-950">
                      🛡️ Heróis Escolhidos ({selectedCharacters.length}) — Gerado por haver combate em grade
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {selectedCharacters.map((hero) => {
                        const heroLabel = hero.customName?.trim() || hero.characterClass;
                        return (
                          <div
                            key={`mini-hero-${hero.id}`}
                            className="cutout-card border-2 border-dashed border-slate-600 rounded-xl overflow-hidden bg-white text-center avoid-break flex flex-col"
                          >
                            <div className="bg-slate-100 text-[8px] font-mono text-slate-500 py-0.5 border-b border-dashed border-slate-400">
                              ▲ base dobrável ▲
                            </div>
                            {/* Costas (rotacionado 180°) */}
                            <div className="p-3 rotate-180 bg-slate-50 border-b border-dashed border-slate-400 min-h-[105px] flex flex-col justify-center items-center">
                              <span className="text-[9px] font-bold uppercase text-slate-500">COSTAS · HERÓI</span>
                              <strong className="text-xs font-black text-slate-900 mt-1">{heroLabel}</strong>
                              <span className="text-[9px] text-slate-600 mt-0.5">
                                Arm {hero.combatPools.armor}d6 · Mov {hero.movement || 4}
                              </span>
                            </div>
                            <div className="bg-amber-50 text-[8px] font-mono font-bold text-amber-900 py-0.5 border-b border-dashed border-slate-500">
                              ✂️ DOBRAR AO MEIO ✂️
                            </div>
                            {/* Frente */}
                            <div className="p-3 bg-white min-h-[105px] flex flex-col justify-center items-center">
                              <span className="text-[9px] font-extrabold uppercase text-amber-800">★ HERÓI ★</span>
                              <strong className="text-sm font-black text-slate-950 mt-0.5 leading-tight">{heroLabel}</strong>
                              <span className="text-[9px] text-slate-600">{hero.characterClass}</span>
                              <span className="text-[9px] font-mono font-bold text-slate-800 mt-1 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-300">
                                ☐ ☐ ☐ Caixas
                              </span>
                            </div>
                            <div className="bg-slate-100 text-[8px] font-mono text-slate-500 py-0.5 border-t border-dashed border-slate-400">
                              ▼ base dobrável ▼
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 8B. Miniaturas dos Monstros e Chefões (conforme os encontros da aventura) */}
                {shouldIncludeMonsterMinis && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-300 pb-1">
                      <h3 className="font-extrabold text-sm text-slate-950">
                        ⚔️ Monstros &amp; Chefões dos Encontros ({totalMonsterMinis} miniaturas escaladas para {playersCount} criança{playersCount > 1 ? 's' : ''})
                      </h3>
                      {onUpdateCreature && (
                        <span className="no-print text-[10px] text-slate-500">
                          Ajustável na aba NPCs &amp; Bestiário
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {monsterMiniItems.flatMap(({ creature, count }) =>
                        Array.from({ length: count }).map((_, tokenIdx) => {
                          const tokenNumber = count > 1 ? ` #${tokenIdx + 1}` : '';
                          return (
                            <div
                              key={`mini-mob-${creature.id}-${tokenIdx}`}
                              className="cutout-card border-2 border-dashed border-rose-500 rounded-xl overflow-hidden bg-white text-center avoid-break flex flex-col"
                            >
                              <div className="bg-rose-50 text-[8px] font-mono text-rose-700 py-0.5 border-b border-dashed border-rose-300">
                                ▲ base dobrável ▲
                              </div>
                              {/* Costas */}
                              <div className="p-3 rotate-180 bg-rose-50/40 border-b border-dashed border-rose-300 min-h-[100px] flex flex-col justify-center items-center">
                                <span className="text-[9px] font-bold uppercase text-rose-700">
                                  {creature.monsterType}{tokenNumber}
                                </span>
                                <strong className="text-xs font-black text-slate-900 mt-1 leading-tight">
                                  {creature.name}
                                </strong>
                                <span className="text-[9px] text-slate-600 mt-0.5">
                                  Arm {creature.combatPools.armor}d6 · Mov {creature.movement || 4}
                                </span>
                              </div>
                              <div className="bg-rose-100 text-[8px] font-mono font-bold text-rose-900 py-0.5 border-b border-dashed border-rose-400">
                                ✂️ DOBRAR AO MEIO ✂️
                              </div>
                              {/* Frente */}
                              <div className="p-3 bg-white min-h-[100px] flex flex-col justify-center items-center">
                                <span className="text-[9px] font-extrabold uppercase text-rose-700">
                                  {creature.monsterType}{tokenNumber}
                                </span>
                                <strong className="text-xs font-black text-slate-950 mt-0.5 leading-tight">
                                  {creature.name}
                                </strong>
                                <span className="text-[9px] font-mono font-bold text-rose-900 mt-1 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-300">
                                  {Array.from({ length: creature.hp }).map(() => '☐').join(' ')} ({creature.hp} {creature.hp === 1 ? 'caixa' : 'caixas'})
                                </span>
                              </div>
                              <div className="bg-rose-50 text-[8px] font-mono text-rose-700 py-0.5 border-t border-dashed border-rose-300">
                                ▼ base dobrável ▼
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}

                {/* 8C. Miniaturas de NPCs (Apenas quando relevantes para movimentação no mapa) */}
                {shouldIncludeNpcMinis && (
                  <div className="space-y-3">
                    <h3 className="font-extrabold text-sm border-b border-slate-300 pb-1 text-slate-950">
                      🧭 NPCs com Movimentação no Mapa ({relevantMapNpcs.length})
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {relevantMapNpcs.map((npc) => (
                        <div
                          key={`mini-npc-${npc.id}`}
                          className="cutout-card border-2 border-dashed border-emerald-600 rounded-xl overflow-hidden bg-white text-center avoid-break flex flex-col"
                        >
                          <div className="bg-emerald-50 text-[8px] font-mono text-emerald-700 py-0.5 border-b border-dashed border-emerald-300">
                            ▲ base dobrável ▲
                          </div>
                          <div className="p-3 rotate-180 bg-emerald-50/40 border-b border-dashed border-emerald-300 min-h-[95px] flex flex-col justify-center items-center">
                            <span className="text-[9px] font-bold uppercase text-emerald-700">NPC NO MAPA</span>
                            <strong className="text-xs font-black text-slate-900 mt-1 leading-tight">{npc.name}</strong>
                          </div>
                          <div className="bg-emerald-100 text-[8px] font-mono font-bold text-emerald-900 py-0.5 border-b border-dashed border-emerald-400">
                            ✂️ DOBRAR AO MEIO ✂️
                          </div>
                          <div className="p-3 bg-white min-h-[95px] flex flex-col justify-center items-center">
                            <span className="text-[9px] font-extrabold uppercase text-emerald-700">ALIADO / NPC</span>
                            <strong className="text-xs font-black text-slate-950 mt-0.5 leading-tight">{npc.name}</strong>
                            <span className="text-[9px] text-slate-600 mt-0.5">{npc.role}</span>
                          </div>
                          <div className="bg-emerald-50 text-[8px] font-mono text-emerald-700 py-0.5 border-t border-dashed border-emerald-300">
                            ▼ base dobrável ▼
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* -------------------------------------------------------------
            9. DIÁRIO FÍSICO DA CAMPANHA (PARA ANOTAÇÕES À MÃO)
            ------------------------------------------------------------- */}
        {(activeSection === 'all' || activeSection === 'diary') && (
          <section className="bg-white text-slate-900 rounded-3xl p-8 sm:p-12 shadow-xl border border-slate-300 print:border-none print:shadow-none print:p-0 page-break">
            <div className="border-b-2 border-slate-900 pb-3 mb-6 flex justify-between items-end">
              <div>
                <span className="text-xs uppercase font-extrabold tracking-widest text-amber-800">
                  Diário Físico do Mestre Hero Kids · Registro Pós-Sessão
                </span>
                <h2 className="text-3xl font-black font-display text-slate-950">
                  Registro da Sessão Presencial
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Preencha à mão com caneta ou lápis logo após o encerramento da sessão com as crianças.
                </p>
              </div>
              <div className="text-right text-xs font-mono text-slate-600">
                Data: ____/____/________ · Sessão nº: ____
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div className="border border-slate-300 rounded-xl p-3 bg-slate-50">
                <strong className="block text-slate-900 mb-1">1. Decisões e ideias mais criativas das crianças:</strong>
                <div className="h-16 border-b border-dashed border-slate-300" />
              </div>

              <div className="border border-slate-300 rounded-xl p-3 bg-slate-50">
                <strong className="block text-slate-900 mb-1">2. Encontros de Hero Kids resolvidos (com ou sem luta):</strong>
                <div className="h-16 border-b border-dashed border-slate-300" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="border border-slate-300 rounded-xl p-3 bg-slate-50">
                  <strong className="block text-slate-900 mb-1">3. Poções e tesouros obtidos:</strong>
                  <div className="h-14 border-b border-dashed border-slate-300" />
                </div>

                <div className="border border-slate-300 rounded-xl p-3 bg-slate-50">
                  <strong className="block text-slate-900 mb-1">4. NPCs com quem fizeram amizade:</strong>
                  <div className="h-14 border-b border-dashed border-slate-300" />
                </div>
              </div>

              <div className="border border-slate-300 rounded-xl p-3 bg-slate-50">
                <strong className="block text-slate-900 mb-1">5. Ganchos para a próxima sessão presencial:</strong>
                <div className="h-16 border-b border-dashed border-slate-300" />
              </div>
            </div>
          </section>
        )}

      </div>
    </div>
  );
};
