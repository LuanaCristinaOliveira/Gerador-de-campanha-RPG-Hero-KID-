import React, { useState, useEffect, useMemo } from 'react';
import {
  Eye, EyeOff, MapPin, Sparkles, Plus, Compass, X, Grid, Footprints,
  Star, Maximize2, Pencil, Trash2, Printer, Check, CheckSquare, Square,
  FileSearch, AlertTriangle, ExternalLink, Download
} from 'lucide-react';
import { MapPointOfInterest, AdventureMap, PendingMapElement } from '../types/rpg';

interface MapExplorerProps {
  pois: MapPointOfInterest[];
  onAddPoi: (poi: MapPointOfInterest) => void;
  maps: AdventureMap[];
  mainMapId: string;
  currentCampaignId: string;
  currentCampaignName: string;
  selectedPrintMapIds: string[];
  onSetMainMap: (mapId: string) => void;
  onRenameMap: (mapId: string, newTitle: string) => void;
  onDeleteMap: (mapId: string) => void;
  onTogglePrintMap: (mapId: string) => void;
  onSelectCampaignPrintMaps: (campaignKey: string) => void;
  onClearPrintMaps: () => void;
  onValidatePendingElement?: (
    mapId: string,
    element: PendingMapElement,
    customDescription?: string
  ) => Promise<{ ok: boolean; message: string }>;
  onOpenGenerateMapModal?: () => void;
  onOpenMasterKit?: () => void;
}

function escapeHtml(text: string): string {
  return String(text || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

async function resolveImageAsDataUrl(imageUrl: string): Promise<string> {
  if (!imageUrl) return '';
  if (imageUrl.startsWith('data:')) return imageUrl;

  const candidates = [imageUrl];
  if (imageUrl.includes('/images/') && !imageUrl.includes('/src/assets/images/')) {
    candidates.push(imageUrl.replace('/images/', '/src/assets/images/'));
  }

  for (const url of candidates) {
    try {
      const response = await fetch(url);
      if (!response.ok) continue;
      const blob = await response.blob();
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('FileReader error'));
        reader.readAsDataURL(blob);
      });
      if (dataUrl) return dataUrl;
    } catch {
      // Try next candidate
    }
  }

  return imageUrl.startsWith('http') ? imageUrl : `${window.location.origin}${imageUrl}`;
}

export const MapExplorer: React.FC<MapExplorerProps> = ({
  pois,
  onAddPoi,
  maps,
  mainMapId,
  currentCampaignId,
  currentCampaignName,
  selectedPrintMapIds,
  onSetMainMap,
  onRenameMap,
  onDeleteMap,
  onTogglePrintMap,
  onSelectCampaignPrintMaps,
  onClearPrintMaps,
  onValidatePendingElement,
  onOpenGenerateMapModal,
  onOpenMasterKit
}) => {
  const [selectedMapId, setSelectedMapId] = useState<string>(mainMapId || maps[0]?.id || '');
  const [isPlayerView, setIsPlayerView] = useState(false);
  const [isAddingPin, setIsAddingPin] = useState(false);
  const [newPinCoord, setNewPinCoord] = useState<{ x: number; y: number } | null>(null);

  // Management & Print modals state
  const [zoomedMapId, setZoomedMapId] = useState<string | null>(null);
  const [editingMapId, setEditingMapId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [confirmDeleteMapId, setConfirmDeleteMapId] = useState<string | null>(null);
  const [adventureFilter, setAdventureFilter] = useState<string>('all');
  const [isPrintPreviewOpen, setIsPrintPreviewOpen] = useState(false);
  const [isPreparingPrint, setIsPreparingPrint] = useState(false);
  const [printFeedback, setPrintFeedback] = useState<string | null>(null);

  // Non-blocking ambiguous element validation state
  const [pendingDescriptions, setPendingDescriptions] = useState<Record<string, string>>({});
  const [validatingElementId, setValidatingElementId] = useState<string | null>(null);
  const [elementValidationFeedback, setElementValidationFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  // Sync active viewport selection when mainMapId updates (e.g., new adventure generated or main map changed) or if current map was deleted
  useEffect(() => {
    if (mainMapId && maps.some(m => m.id === mainMapId)) {
      setSelectedMapId(mainMapId);
      setIsAddingPin(false);
      setNewPinCoord(null);
    } else if (maps.length > 0 && !maps.some(m => m.id === selectedMapId)) {
      setSelectedMapId(maps[0].id);
    }
  }, [mainMapId, maps]);

  const currentMap = useMemo(() => {
    return maps.find(m => m.id === selectedMapId) || maps.find(m => m.id === mainMapId) || maps[0] || null;
  }, [maps, selectedMapId, mainMapId]);

  const mainMap = useMemo(() => {
    return maps.find(m => m.id === mainMapId) || maps[0] || null;
  }, [maps, mainMapId]);

  const visiblePois = useMemo(() => {
    if (!currentMap) return [];
    return pois.filter(poi =>
      poi.mapId ? poi.mapId === currentMap.id : currentMap.id === 'map-eldoria-regional'
    );
  }, [pois, currentMap]);

  const [selectedPoi, setSelectedPoi] = useState<MapPointOfInterest | null>(visiblePois[0] || null);

  useEffect(() => {
    if (visiblePois.length === 0) {
      setSelectedPoi(null);
      return;
    }
    if (!selectedPoi || !visiblePois.some(p => p.id === selectedPoi.id)) {
      setSelectedPoi(visiblePois[0]);
    }
  }, [visiblePois, selectedPoi]);

  const adventureGroups = useMemo(() => {
    const groups = new globalThis.Map<string, { key: string; name: string; count: number }>();
    for (const m of maps) {
      const key = m.campaignId || m.campaignName || 'default';
      const name = m.campaignName || currentCampaignName || 'Aventura Hero Kids';
      const existing = groups.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        groups.set(key, { key, name, count: 1 });
      }
    }
    return Array.from(groups.values());
  }, [maps, currentCampaignName]);

  const filteredLibraryMaps = useMemo(() => {
    if (adventureFilter === 'all') return maps;
    return maps.filter(m => (m.campaignId || m.campaignName || 'default') === adventureFilter);
  }, [maps, adventureFilter]);

  const selectedPrintMaps = useMemo(() => {
    return maps.filter(m => selectedPrintMapIds.includes(m.id));
  }, [maps, selectedPrintMapIds]);

  const zoomedMap = useMemo(() => {
    return zoomedMapId ? maps.find(m => m.id === zoomedMapId) || null : null;
  }, [maps, zoomedMapId]);

  // Form for new pin
  const [pinTitle, setPinTitle] = useState('');
  const [pinDesc, setPinDesc] = useState('');
  const [pinSecret, setPinSecret] = useState('');
  const [pinD6Test, setPinD6Test] = useState('');
  const [pinType, setPinType] = useState<MapPointOfInterest['type']>('quest');

  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isAddingPin) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    setNewPinCoord({ x, y });
  };

  const handleSavePin = () => {
    if (!newPinCoord || !pinTitle || !currentMap) return;
    const newPoi: MapPointOfInterest = {
      id: 'poi-' + Math.random().toString(36).substring(2, 9),
      mapId: currentMap.id,
      title: pinTitle,
      description: pinDesc || 'Ponto de interesse misterioso.',
      gmSecret: pinSecret || undefined,
      d6Test: pinD6Test || undefined,
      xPercent: newPinCoord.x,
      yPercent: newPinCoord.y,
      type: pinType
    };
    onAddPoi(newPoi);
    setSelectedPoi(newPoi);
    setIsAddingPin(false);
    setNewPinCoord(null);
    setPinTitle('');
    setPinDesc('');
    setPinSecret('');
    setPinD6Test('');
  };

  const handleStartRename = (m: AdventureMap) => {
    setEditingMapId(m.id);
    setEditingTitle(m.title);
    setConfirmDeleteMapId(null);
  };

  const handleCommitRename = (mapId: string) => {
    const trimmed = editingTitle.trim();
    if (trimmed) {
      onRenameMap(mapId, trimmed);
    }
    setEditingMapId(null);
    setEditingTitle('');
  };

  const pendingElementsForCurrentMap = useMemo(() => {
    return (currentMap?.pendingElements || []).filter(p => p.status === 'pending');
  }, [currentMap]);

  const handleValidateElementClick = async (element: PendingMapElement) => {
    if (!currentMap || !onValidatePendingElement) return;
    setValidatingElementId(element.id);
    setElementValidationFeedback(null);
    try {
      const desc = pendingDescriptions[element.id] ?? element.proposedDescription;
      const result = await onValidatePendingElement(currentMap.id, element, desc);
      setElementValidationFeedback(result);
    } catch {
      setElementValidationFeedback({
        ok: false,
        message: `Erro ao validar "${element.name}". Tente novamente.`
      });
    } finally {
      setValidatingElementId(null);
    }
  };

  const buildSelectedMapsPrintHtml = async (mapsToPrint: AdventureMap[]): Promise<string> => {
    const resolvedMaps = await Promise.all(
      mapsToPrint.map(async (m) => ({
        map: m,
        dataUrl: await resolveImageAsDataUrl(m.imageUrl)
      }))
    );

    const sectionsHtml = resolvedMaps
      .map(({ map, dataUrl }, idx) => {
        const typeLabel =
          map.type === 'tactical_grid'
            ? 'Grade Tática · Movimento Hero Kids: 4 Casas (Ladino: 5)'
            : 'Mapa Regional · Exploração';
        const adventureLabel = map.campaignName || currentCampaignName || 'Aventura Hero Kids';
        const legendHtml =
          map.gridLegend && map.gridLegend.length > 0
            ? `<div class="legend-grid">
                ${map.gridLegend
                  .map(
                    (item) => `
                  <div class="legend-card">
                    <strong>${escapeHtml(item.location)}</strong>
                    <p>${escapeHtml(item.description)}</p>
                    ${item.d6Rule ? `<span class="rule-badge">${escapeHtml(item.d6Rule)}</span>` : ''}
                  </div>`
                  )
                  .join('')}
              </div>`
            : '';

        return `
          <section class="map-page ${idx < resolvedMaps.length - 1 ? 'page-break' : ''}">
            <div class="map-header">
              <div>
                <div class="map-meta">${escapeHtml(typeLabel)} · Aventura: ${escapeHtml(adventureLabel)}</div>
                <h2>${escapeHtml(map.title)}</h2>
                <p class="map-subtitle">${escapeHtml(map.subtitle || map.description)}</p>
              </div>
              <div class="map-counter">Mapa ${idx + 1} de ${resolvedMaps.length}</div>
            </div>
            <div class="map-frame">
              <img src="${dataUrl}" alt="${escapeHtml(map.title)}" />
            </div>
            ${
              map.type === 'tactical_grid'
                ? `<div class="tactical-rules">
                    <strong>Regras Oficiais de Grade Hero Kids v3.1:</strong>
                    Movimento: 4 casas (Ladino: 5) · Corpo a Corpo: adjacente · À Distância: até 6 casas (-1d6 adjacente) · Magia: até 4 casas.
                  </div>`
                : ''
            }
            ${legendHtml}
          </section>
        `;
      })
      .join('');

    return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Hero Kids — Mapas Selecionados para Impressão</title>
  <style>
    @page { size: A4 landscape; margin: 10mm; }
    * { box-sizing: border-box; }
    body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; background: #ffffff; margin: 0; padding: 12px; }
    .no-print-bar { background: #fef3c7; border: 2px solid #f59e0b; border-radius: 10px; padding: 12px 16px; margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center; }
    .no-print-bar button { background: #d97706; color: #ffffff; border: none; border-radius: 8px; padding: 8px 16px; font-weight: 700; cursor: pointer; }
    .map-page { padding: 4px 0 12px 0; }
    .page-break { page-break-after: always; break-after: page; }
    .map-header { border-bottom: 2px solid #0f172a; padding-bottom: 8px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; }
    .map-meta { font-size: 11px; font-weight: 700; text-transform: uppercase; color: #92400e; margin-bottom: 2px; }
    .map-header h2 { margin: 0; font-size: 22px; color: #020617; }
    .map-subtitle { margin: 3px 0 0 0; font-size: 12px; color: #475569; }
    .map-counter { font-size: 11px; font-family: monospace; color: #475569; white-space: nowrap; }
    .map-frame { border: 2px solid #0f172a; border-radius: 10px; overflow: hidden; background: #0f172a; display: flex; justify-content: center; align-items: center; margin-bottom: 10px; page-break-inside: avoid; break-inside: avoid; }
    .map-frame img { width: 100%; max-height: 138mm; height: auto; object-fit: contain; display: block; }
    .tactical-rules { background: #fffbeb; border: 1px solid #f59e0b; border-radius: 8px; padding: 8px 10px; font-size: 11px; color: #78350f; margin-bottom: 8px; page-break-inside: avoid; break-inside: avoid; }
    .legend-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; page-break-inside: avoid; break-inside: avoid; }
    .legend-card { border: 1px solid #cbd5e1; border-radius: 8px; padding: 8px; background: #f8fafc; font-size: 11px; }
    .legend-card strong { display: block; color: #0f172a; margin-bottom: 3px; }
    .legend-card p { margin: 0 0 4px 0; color: #475569; line-height: 1.35; }
    .rule-badge { display: inline-block; background: #fef3c7; border: 1px solid #fcd34d; color: #92400e; font-family: monospace; font-weight: 700; font-size: 10px; padding: 2px 6px; border-radius: 4px; }
    @media print {
      body { padding: 0; }
      .no-print-bar { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="no-print-bar">
    <div>
      <strong>Mapas Selecionados Hero Kids (${resolvedMaps.length})</strong>
      <div style="font-size:12px;color:#78350f;">Proporção original e legibilidade da grade preservadas para impressão A4.</div>
    </div>
    <button onclick="window.print()">Imprimir agora</button>
  </div>
  ${sectionsHtml}
</body>
</html>`;
  };

  const handlePrintSelectedMaps = async () => {
    if (selectedPrintMaps.length === 0) return;
    setIsPreparingPrint(true);
    setPrintFeedback(null);
    try {
      const printableHtml = await buildSelectedMapsPrintHtml(selectedPrintMaps);
      const existingFrame = document.getElementById('hero-kids-selected-maps-print-frame');
      if (existingFrame) existingFrame.remove();

      const iframe = document.createElement('iframe');
      iframe.id = 'hero-kids-selected-maps-print-frame';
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
            setPrintFeedback(`Impressão iniciada para ${selectedPrintMaps.length} mapa(s) selecionado(s).`);
          } catch {
            setPrintFeedback('Use "Baixar A4 Selecionados" caso o navegador bloqueie a janela de impressão.');
          } finally {
            setTimeout(() => {
              const el = document.getElementById('hero-kids-selected-maps-print-frame');
              if (el) el.remove();
            }, 5000);
          }
        }, 500);
      }
    } catch {
      setPrintFeedback('Não foi possível preparar a impressão agora. Tente novamente.');
    } finally {
      setIsPreparingPrint(false);
    }
  };

  const handleDownloadSelectedMapsHtml = async () => {
    if (selectedPrintMaps.length === 0) return;
    setIsPreparingPrint(true);
    try {
      const html = await buildSelectedMapsPrintHtml(selectedPrintMaps);
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Hero-Kids-Mapas-Selecionados-${selectedPrintMaps.length}.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } finally {
      setIsPreparingPrint(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* 1. Map Selector & Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
          {maps.map((m) => {
            const isSel = currentMap?.id === m.id;
            const isMain = m.id === mainMapId;
            return (
              <button
                key={m.id}
                onClick={() => {
                  setSelectedMapId(m.id);
                  setIsAddingPin(false);
                  setNewPinCoord(null);
                }}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer border ${
                  isSel
                    ? 'bg-amber-500 text-amber-950 border-amber-400 shadow-md shadow-amber-950/40'
                    : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white'
                }`}
              >
                {m.type === 'tactical_grid' ? (
                  <Grid className="w-3.5 h-3.5" />
                ) : (
                  <Compass className="w-3.5 h-3.5" />
                )}
                <span>{m.title}</span>
                {isMain && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded font-bold flex items-center gap-0.5 ${
                      isSel ? 'bg-amber-950/20 text-amber-950' : 'bg-amber-500/20 text-amber-300'
                    }`}
                    title="Mapa Principal da Aventura"
                  >
                    <Star className="w-2.5 h-2.5 fill-current" />
                    Principal
                  </span>
                )}
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                    isSel ? 'bg-amber-950/15 text-amber-950' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {m.type === 'tactical_grid' ? 'Grade' : 'Regional'}
                </span>
              </button>
            );
          })}
        </div>

        {onOpenGenerateMapModal && (
          <button
            onClick={onOpenGenerateMapModal}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-amber-950 text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Gerar Novo Mapa com IA</span>
          </button>
        )}
      </div>

      {!currentMap ? (
        <div className="p-8 rounded-3xl bg-slate-900/90 border border-slate-800 text-center space-y-3">
          <p className="text-sm text-slate-300">
            Nenhum mapa cadastrado na biblioteca no momento. Gere um novo mapa com IA para começar.
          </p>
          {onOpenGenerateMapModal && (
            <button
              onClick={onOpenGenerateMapModal}
              className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-amber-950 font-bold text-xs rounded-xl cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Gerar Novo Mapa com IA</span>
            </button>
          )}
        </div>
      ) : (
        <>
          {/* 2. Header Bar + Modo Mestre / Modo Jogadores */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between pb-2 gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-amber-400">
                {currentMap.type === 'tactical_grid' ? (
                  <Grid className="w-4 h-4" />
                ) : (
                  <Compass className="w-4 h-4" />
                )}
                <span>
                  {currentMap.type === 'tactical_grid'
                    ? 'Grade Tática · Movimento Hero Kids (4 Casas)'
                    : 'Regional · Mapa de Exploração'}
                </span>
                <span className="text-slate-600">•</span>
                <span className="text-slate-300">
                  Aventura: <strong className="text-amber-200">{currentMap.campaignName || currentCampaignName}</strong>
                </span>
                {currentMap.id === mainMapId && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[11px] font-bold">
                    <Star className="w-3 h-3 fill-current" />
                    Mapa Principal
                  </span>
                )}
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-amber-100 font-display">
                {currentMap.title}
              </h1>
              <p className="text-xs text-slate-400">
                {currentMap.subtitle || currentMap.description}
              </p>
            </div>

            {/* Player View vs Master View Toggle, Add Pin, Main Map & Zoom */}
            <div className="flex flex-wrap items-center gap-2.5">
              {currentMap.id !== mainMapId && (
                <button
                  onClick={() => onSetMainMap(currentMap.id)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 transition-all cursor-pointer"
                >
                  <Star className="w-3.5 h-3.5" />
                  <span>Definir como Principal</span>
                </button>
              )}

              <button
                onClick={() => setZoomedMapId(currentMap.id)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5 text-amber-400" />
                <span>Ampliar</span>
              </button>

              <button
                onClick={() => setIsPlayerView(!isPlayerView)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                  isPlayerView
                    ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300'
                    : 'bg-amber-950/60 border-amber-500 text-amber-300'
                }`}
              >
                {isPlayerView ? (
                  <>
                    <EyeOff className="w-4 h-4 text-emerald-400" />
                    <span>Modo Jogadores</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4 text-amber-400" />
                    <span>Modo Mestre</span>
                  </>
                )}
              </button>

              {!isPlayerView && currentMap.type !== 'tactical_grid' && (
                <button
                  onClick={() => setIsAddingPin(!isAddingPin)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
                    isAddingPin
                      ? 'bg-amber-500 text-amber-950 border-amber-400'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                  }`}
                >
                  <Plus className="w-4 h-4" />
                  <span>{isAddingPin ? 'Clique no Mapa...' : 'Adicionar Ponto'}</span>
                </button>
              )}
            </div>
          </div>

          {isAddingPin && (
            <div className="p-3 bg-amber-500/10 border border-amber-500/40 rounded-xl text-xs text-amber-200 flex items-center justify-between">
              <span>
                <strong>Clique em qualquer lugar no mapa abaixo</strong> para posicionar um novo ponto de interesse!
              </span>
              <button
                onClick={() => { setIsAddingPin(false); setNewPinCoord(null); }}
                className="text-amber-400 hover:text-white cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          )}

          {!isPlayerView && (pendingElementsForCurrentMap.length > 0 || elementValidationFeedback) && (
            <div className="p-4 rounded-2xl bg-slate-900/95 border border-amber-500/40 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-amber-300 font-bold">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>
                    Validação Opcional de Elementos Inéditos ({pendingElementsForCurrentMap.length} pendente(s))
                  </span>
                </div>
                <span className="text-[11px] text-slate-400">
                  O mapa completo foi preservado. Valide abaixo para salvar novos componentes na biblioteca reutilizável.
                </span>
              </div>

              {elementValidationFeedback && (
                <div
                  className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                    elementValidationFeedback.ok
                      ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                      : 'bg-rose-950/40 border-rose-500/40 text-rose-200'
                  }`}
                >
                  <span>{elementValidationFeedback.message}</span>
                  <button
                    type="button"
                    onClick={() => setElementValidationFeedback(null)}
                    className="text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {pendingElementsForCurrentMap.map((pending) => {
                const editedValue = pendingDescriptions[pending.id] ?? pending.proposedDescription;
                const isSaving = validatingElementId === pending.id;
                return (
                  <div
                    key={pending.id}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex flex-col md:flex-row md:items-center gap-3"
                  >
                    <div className="flex-1 space-y-1.5">
                      <div className="flex items-center gap-2">
                        <strong className="text-amber-200">{pending.name}</strong>
                        {pending.category && (
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] font-mono">
                            {pending.category}
                          </span>
                        )}
                      </div>
                      <input
                        type="text"
                        value={editedValue}
                        onChange={(e) =>
                          setPendingDescriptions((prev) => ({
                            ...prev,
                            [pending.id]: e.target.value
                          }))
                        }
                        placeholder="Descreva como este elemento deve aparecer visto de cima (90°)..."
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
                      />
                    </div>
                    {onValidatePendingElement && (
                      <button
                        type="button"
                        onClick={() => handleValidateElementClick(pending)}
                        disabled={isSaving}
                        className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-amber-950 font-bold text-xs cursor-pointer disabled:opacity-50 shrink-0"
                      >
                        {isSaving ? 'Salvando...' : 'Validar e Salvar na Biblioteca'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* 3. Main Map Viewport + 4. Map Legend Footer */}
          <div className="relative rounded-3xl overflow-hidden border-2 border-amber-900/40 shadow-2xl bg-slate-950 select-none">
            <div
              onClick={handleMapClick}
              className={`relative w-full aspect-[16/9] bg-slate-950 ${isAddingPin ? 'cursor-crosshair ring-2 ring-amber-400' : ''}`}
            >
              <img
                src={currentMap.imageUrl}
                alt={currentMap.title}
                onError={(e) => {
                  if (!e.currentTarget.src.includes('/src/assets/images/')) {
                    const fallback = currentMap.imageUrl.replace('/images/', '/src/assets/images/');
                    e.currentTarget.src = fallback;
                  }
                }}
                className={`w-full h-full object-contain transition-all ${
                  isPlayerView ? 'contrast-105' : ''
                }`}
              />

              {/* Interactive POI Pins (shown on regional maps) */}
              {currentMap.type !== 'tactical_grid' && visiblePois.map(poi => {
                const isSelected = selectedPoi?.id === poi.id;
                return (
                  <button
                    key={poi.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedPoi(poi);
                    }}
                    style={{ left: `${poi.xPercent}%`, top: `${poi.yPercent}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer transition-transform duration-200 ${
                      isSelected ? 'scale-125 z-30' : 'hover:scale-115 z-20'
                    }`}
                    title={isPlayerView ? poi.title : `${poi.title} (Clique para detalhes)`}
                  >
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center shadow-lg border-2 transition-all ${
                      isSelected
                        ? 'bg-amber-400 text-amber-950 border-white ring-4 ring-amber-400/50'
                        : poi.type === 'village'
                        ? 'bg-blue-600 text-white border-blue-200'
                        : poi.type === 'forest'
                        ? 'bg-emerald-600 text-white border-emerald-200'
                        : poi.type === 'danger'
                        ? 'bg-rose-600 text-white border-rose-200'
                        : 'bg-amber-600 text-white border-amber-200'
                    }`}>
                      <MapPin className="w-5 h-5 fill-current" />
                    </div>

                    {/* Pin label tooltip */}
                    <div className={`absolute top-full left-1/2 -translate-x-1/2 mt-1 px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap shadow-md pointer-events-none transition-opacity ${
                      isSelected ? 'opacity-100 bg-slate-900/90 text-amber-300 border border-amber-500/40' : 'opacity-0 group-hover:opacity-100 bg-black/80 text-white'
                    }`}>
                      {poi.title}
                    </div>
                  </button>
                );
              })}

              {/* Temporary pin when placing new one */}
              {newPinCoord && (
                <div
                  style={{ left: `${newPinCoord.x}%`, top: `${newPinCoord.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-amber-400 text-amber-950 border-2 border-white flex items-center justify-center animate-bounce z-40"
                >
                  <Plus className="w-5 h-5" />
                </div>
              )}
            </div>

            {/* 4. Map Legend Footer */}
            {currentMap.type === 'tactical_grid' ? (
              <div className="p-4 bg-slate-900/95 border-t border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between text-xs text-slate-300 gap-2">
                  <div className="flex items-center gap-2 font-bold text-amber-400">
                    <Footprints className="w-4 h-4" />
                    <span>Regra Hero Kids v3.1: Movimento de 4 Casas (Ladino: 5)</span>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    Corpo a Corpo = Adjacente | À Distância = até 6 casas (-1d6 adjacente) | Magia = até 4 casas
                  </span>
                </div>

                {currentMap.gridLegend && currentMap.gridLegend.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 pt-2 border-t border-slate-800">
                    {currentMap.gridLegend.map((item, idx) => (
                      <div key={idx} className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs space-y-1">
                        <strong className="text-amber-200 block text-xs">{item.location}</strong>
                        <p className="text-slate-400 text-[11px] leading-relaxed">{item.description}</p>
                        {item.d6Rule && (
                          <span className="inline-block text-[10px] font-mono font-bold text-amber-400 bg-amber-950/50 px-2 py-0.5 rounded border border-amber-900/40">
                            {item.d6Rule}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-4 bg-slate-900/95 border-t border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between text-xs text-slate-400 gap-3">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="font-semibold text-slate-300">Legenda:</span>
                    <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-blue-600" /> Vila / Refúgio</div>
                    <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-emerald-600" /> Bosque Mágico</div>
                    <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-rose-600" /> Caverna / Montanha</div>
                    <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-amber-600" /> Ponto de Missão</div>
                  </div>

                  <div className="text-[11px] text-slate-500">
                    Dica: Projete esta tela na TV no <strong>Modo Jogadores</strong> para as crianças acompanharem a jornada!
                  </div>
                </div>

                {currentMap.gridLegend && currentMap.gridLegend.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 pt-2 border-t border-slate-800">
                    {currentMap.gridLegend.map((item, idx) => (
                      <div key={idx} className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs space-y-1">
                        <strong className="text-amber-200 block text-xs">{item.location}</strong>
                        <p className="text-slate-400 text-[11px] leading-relaxed">{item.description}</p>
                        {item.d6Rule && (
                          <span className="inline-block text-[10px] font-mono font-bold text-amber-400 bg-amber-950/50 px-2 py-0.5 rounded border border-amber-900/40">
                            {item.d6Rule}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 5. Painel Inferior de Detalhes e Criação de Pontos */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {selectedPoi ? (
              <div className="md:col-span-2 bg-slate-900/95 border border-amber-950/40 rounded-2xl p-6 shadow-xl">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-amber-400" />
                    <h3 className="text-lg font-bold text-amber-100 font-display">
                      {selectedPoi.title}
                    </h3>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-md bg-slate-800 text-slate-300 font-mono">
                    {selectedPoi.type.toUpperCase()}
                  </span>
                </div>

                <p className="text-sm text-slate-300 mt-4 leading-relaxed">
                  {selectedPoi.description}
                </p>

                {/* GM Only Information */}
                {!isPlayerView ? (
                  <div className="mt-5 space-y-3 pt-4 border-t border-slate-800/80">
                    {selectedPoi.gmSecret && (
                      <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-900/40 text-xs">
                        <strong className="text-amber-400 block mb-1">
                          Segredo do Mestre (O que está escondido aqui):
                        </strong>
                        <span className="text-slate-300 leading-relaxed">
                          {selectedPoi.gmSecret}
                        </span>
                      </div>
                    )}

                    {selectedPoi.d6Test && (
                      <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                        <strong className="text-emerald-400 block mb-1">
                          Teste D6 Sugerido neste Local:
                        </strong>
                        <span className="text-slate-300 font-mono">
                          {selectedPoi.d6Test}
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="mt-4 p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/30 text-xs text-emerald-300">
                    Este local pode ser explorado livremente pelos heróis mirins!
                  </div>
                )}
              </div>
            ) : (
              <div className="md:col-span-2 bg-slate-900/70 border border-slate-800 rounded-2xl p-6 text-xs text-slate-400 flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-200 mb-1">
                    {currentMap.type === 'tactical_grid' ? 'Mapa Tático em Grade' : 'Nenhum ponto marcado neste mapa'}
                  </h3>
                  <p className="leading-relaxed">
                    {currentMap.type === 'tactical_grid'
                      ? 'Use a legenda acima para conduzir o encontro na grade de 4 casas (Ladino: 5 casas).'
                      : 'Clique em "Adicionar Ponto" no cabeçalho acima para marcar locais importantes neste mapa regional.'}
                  </p>
                </div>
              </div>
            )}

            {/* New Pin Form when coordinate is chosen */}
            {newPinCoord ? (
              <div className="bg-slate-900/95 border border-amber-500/50 rounded-2xl p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <h4 className="font-bold text-sm text-amber-300">Novo Ponto de Interesse</h4>
                  <button onClick={() => setNewPinCoord(null)} className="text-slate-500 hover:text-white cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div>
                  <label className="text-xs text-slate-400 block mb-1">Nome do Local</label>
                  <input
                    type="text"
                    placeholder="Ex: O Poço dos Desejos Brilhantes"
                    value={pinTitle}
                    onChange={e => setPinTitle(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-400 block mb-1">Tipo</label>
                  <select
                    value={pinType}
                    onChange={e => setPinType(e.target.value as MapPointOfInterest['type'])}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white"
                  >
                    <option value="quest">Ponto de Missão</option>
                    <option value="village">Vila / Refúgio</option>
                    <option value="forest">Bosque Mágico</option>
                    <option value="danger">Caverna / Perigo</option>
                    <option value="water">Rio / Lago</option>
                    <option value="ruins">Ruínas</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-400 block mb-1">Descrição para as Crianças</label>
                  <textarea
                    rows={2}
                    placeholder="O que as crianças veem ao chegar..."
                    value={pinDesc}
                    onChange={e => setPinDesc(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="text-xs text-amber-400 block mb-1">Segredo do Mestre</label>
                  <input
                    type="text"
                    placeholder="Ex: Uma fada dorme dentro do balde."
                    value={pinSecret}
                    onChange={e => setPinSecret(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="text-xs text-emerald-400 block mb-1">Teste D6 Sugerido</label>
                  <input
                    type="text"
                    placeholder="Ex: Destreza + Acrobacia vs Normal 5"
                    value={pinD6Test}
                    onChange={e => setPinD6Test(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white"
                  />
                </div>

                <button
                  onClick={handleSavePin}
                  disabled={!pinTitle}
                  className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-amber-950 font-bold text-xs rounded-xl transition-all cursor-pointer disabled:opacity-50"
                >
                  Salvar Ponto no Mapa
                </button>
              </div>
            ) : (
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between text-xs text-slate-400">
                <div>
                  <h4 className="font-bold text-sm text-slate-200 mb-2">Dica de Mestrado</h4>
                  <p className="leading-relaxed">
                    Deixe as crianças desenharem no mapa impresso ou sugerirem novos lugares! Se alguém disser "será que tem uma cabana mágica ali no rio?", você pode clicar em <strong>Adicionar Ponto</strong> e criar a cabana imediatamente!
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-800/80 text-amber-300">
                  Pontos neste mapa: {visiblePois.length} · Total geral: {pois.length}
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* 6. Biblioteca de Mapas, Gerenciamento & Impressão Independente */}
      <section className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-6 space-y-5 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-extrabold text-amber-100 font-display">
                Biblioteca de Mapas & Seleção para Impressão
              </h2>
              <span className="px-2.5 py-0.5 rounded-lg bg-slate-800 text-slate-300 text-xs font-mono">
                {maps.length} mapa(s) salvo(s)
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Mapa principal atual:{' '}
              <strong className="text-amber-300">{mainMap ? mainMap.title : 'Nenhum'}</strong>.{' '}
              A biblioteca preserva mapas de todas as aventuras e permite selecionar qualquer combinação para impressão.
            </p>
          </div>

          {/* Print Selection Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1.5 rounded-xl bg-amber-950/40 border border-amber-500/30 text-xs font-bold text-amber-200">
              {selectedPrintMaps.length} selecionado(s) para impressão
            </span>

            <button
              type="button"
              onClick={() => onSelectCampaignPrintMaps(currentCampaignId || currentCampaignName)}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold cursor-pointer transition-all"
            >
              Selecionar todos da aventura atual
            </button>

            {selectedPrintMaps.length > 0 && (
              <button
                type="button"
                onClick={onClearPrintMaps}
                className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 text-xs font-semibold cursor-pointer transition-all"
              >
                Desmarcar todos
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsPrintPreviewOpen(true)}
              disabled={selectedPrintMaps.length === 0}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 text-xs font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              <FileSearch className="w-3.5 h-3.5" />
              <span>Visualizar Impressão</span>
            </button>

            <button
              type="button"
              onClick={handlePrintSelectedMaps}
              disabled={selectedPrintMaps.length === 0 || isPreparingPrint}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-amber-950 text-xs font-extrabold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-md transition-all"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{isPreparingPrint ? 'Preparando...' : 'Imprimir mapas selecionados'}</span>
            </button>

            {onOpenMasterKit && (
              <button
                type="button"
                onClick={onOpenMasterKit}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-950/50 hover:bg-emerald-900/50 text-emerald-300 border border-emerald-500/30 text-xs font-bold cursor-pointer transition-all"
                title="Abrir Kit do Mestre completo com os mapas selecionados"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Abrir no Kit do Mestre</span>
              </button>
            )}
          </div>
        </div>

        {printFeedback && (
          <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/40 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-2">
            <span>{printFeedback}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadSelectedMapsHtml}
                className="px-3 py-1 rounded-lg bg-amber-500 text-amber-950 font-bold text-xs flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Baixar A4 Selecionados</span>
              </button>
              <button
                type="button"
                onClick={() => setPrintFeedback(null)}
                className="text-amber-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Adventure Filter Bar */}
        {adventureGroups.length > 1 && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-400 font-semibold">Filtrar por aventura:</span>
            <button
              type="button"
              onClick={() => setAdventureFilter('all')}
              className={`px-3 py-1 rounded-lg border font-semibold cursor-pointer transition-all ${
                adventureFilter === 'all'
                  ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              Todas ({maps.length})
            </button>
            {adventureGroups.map(group => (
              <div key={group.key} className="inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setAdventureFilter(group.key)}
                  className={`px-3 py-1 rounded-lg border font-semibold cursor-pointer transition-all ${
                    adventureFilter === group.key
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {group.name} ({group.count})
                </button>
                <button
                  type="button"
                  onClick={() => onSelectCampaignPrintMaps(group.key)}
                  className="px-2 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[11px] text-emerald-300 cursor-pointer"
                  title={`Selecionar todos os mapas de "${group.name}" para impressão`}
                >
                  + Impressão
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Library Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredLibraryMaps.map((m) => {
            const isMain = m.id === mainMapId;
            const isViewing = currentMap?.id === m.id;
            const isSelectedForPrint = selectedPrintMapIds.includes(m.id);
            const isEditing = editingMapId === m.id;
            const isConfirmingDelete = confirmDeleteMapId === m.id;
            const adventureLabel = m.campaignName || currentCampaignName || 'Aventura Hero Kids';

            return (
              <div
                key={m.id}
                className={`rounded-2xl border bg-slate-950/90 overflow-hidden flex flex-col transition-all ${
                  isMain
                    ? 'border-amber-500/60 shadow-lg shadow-amber-950/20'
                    : isSelectedForPrint
                    ? 'border-emerald-500/40'
                    : 'border-slate-800'
                }`}
              >
                {/* Thumbnail with preserved aspect ratio */}
                <div className="relative aspect-[16/9] bg-slate-950 border-b border-slate-800 group">
                  <img
                    src={m.imageUrl}
                    alt={m.title}
                    onError={(e) => {
                      if (!e.currentTarget.src.includes('/src/assets/images/')) {
                        e.currentTarget.src = m.imageUrl.replace('/images/', '/src/assets/images/');
                      }
                    }}
                    className="w-full h-full object-contain"
                  />

                  <div className="absolute top-2 left-2 flex flex-wrap gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                        m.type === 'tactical_grid'
                          ? 'bg-slate-900/90 text-amber-300 border-amber-500/40'
                          : 'bg-slate-900/90 text-emerald-300 border-emerald-500/40'
                      }`}
                    >
                      {m.type === 'tactical_grid' ? 'Grade Tática' : 'Regional'}
                    </span>
                    {isMain && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500 text-amber-950 flex items-center gap-1 shadow">
                        <Star className="w-2.5 h-2.5 fill-current" />
                        Principal
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setZoomedMapId(m.id)}
                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700 cursor-pointer"
                    title="Visualizar mapa ampliado"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Metadata & Actions */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="text-[11px] text-amber-400/90 font-semibold truncate">
                      Aventura: {adventureLabel}
                    </div>

                    {isEditing ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleCommitRename(m.id);
                            if (e.key === 'Escape') {
                              setEditingMapId(null);
                              setEditingTitle('');
                            }
                          }}
                          autoFocus
                          className="flex-1 bg-slate-900 border border-amber-500 rounded-lg px-2.5 py-1.5 text-xs text-white"
                        />
                        <button
                          type="button"
                          onClick={() => handleCommitRename(m.id)}
                          className="p-1.5 rounded-lg bg-emerald-500 text-emerald-950 hover:bg-emerald-400 cursor-pointer"
                          title="Salvar nome"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingMapId(null);
                            setEditingTitle('');
                          }}
                          className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
                          title="Cancelar edição"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <h3 className="text-sm font-bold text-slate-100 leading-snug">
                        {m.title}
                      </h3>
                    )}

                    <p className="text-[11px] text-slate-400 line-clamp-2">
                      {m.description || m.subtitle}
                    </p>
                  </div>

                  {/* Print Checkbox & Management Row */}
                  <div className="space-y-2.5 pt-2 border-t border-slate-800/80">
                    <button
                      type="button"
                      onClick={() => onTogglePrintMap(m.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                        isSelectedForPrint
                          ? 'bg-emerald-950/50 border-emerald-500/60 text-emerald-200'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {isSelectedForPrint ? (
                          <CheckSquare className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-500" />
                        )}
                        <span>Selecionar para impressão</span>
                      </span>
                      <span className="text-[10px] font-mono">
                        {isSelectedForPrint ? 'Incluído' : 'Fora'}
                      </span>
                    </button>

                    {isConfirmingDelete ? (
                      <div className="p-2.5 rounded-xl bg-rose-950/60 border border-rose-500/60 space-y-2">
                        <div className="flex items-start gap-1.5 text-[11px] text-rose-200">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                          <span>
                            Excluir apenas <strong>{m.title}</strong>? A aventura e os demais mapas não serão excluídos.
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteMap(m.id);
                              setConfirmDeleteMapId(null);
                            }}
                            className="flex-1 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-[11px] cursor-pointer"
                          >
                            Confirmar Exclusão
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteMapId(null)}
                            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-[11px] cursor-pointer"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedMapId(m.id);
                            setIsAddingPin(false);
                          }}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer transition-all ${
                            isViewing
                              ? 'bg-amber-500/20 border-amber-500/50 text-amber-200'
                              : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white'
                          }`}
                        >
                          {isViewing ? 'Visualizando' : 'Abrir'}
                        </button>

                        <button
                          type="button"
                          onClick={() => setZoomedMapId(m.id)}
                          className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-slate-900 border border-slate-800 text-slate-300 hover:text-white cursor-pointer"
                        >
                          Ampliar
                        </button>

                        <button
                          type="button"
                          onClick={() => handleStartRename(m)}
                          className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-slate-900 border border-slate-800 text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>Renomear</span>
                        </button>

                        {!isMain && (
                          <button
                            type="button"
                            onClick={() => onSetMainMap(m.id)}
                            className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-slate-900 border border-amber-500/30 text-amber-300 hover:bg-amber-500/10 flex items-center gap-1 cursor-pointer"
                          >
                            <Star className="w-3 h-3" />
                            <span>Tornar Principal</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteMapId(m.id);
                            setEditingMapId(null);
                          }}
                          className="ml-auto px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-slate-900 border border-rose-900/50 text-rose-300 hover:bg-rose-950/60 flex items-center gap-1 cursor-pointer"
                          title="Excluir este mapa"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Excluir</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Enlarged Map Lightbox Modal */}
      {zoomedMap && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setZoomedMapId(null)}
        >
          <div
            className="bg-slate-900 border border-amber-500/40 rounded-3xl max-w-6xl w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-800">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-amber-400 font-semibold">
                  <span>{zoomedMap.type === 'tactical_grid' ? 'Grade Tática' : 'Regional'}</span>
                  <span>•</span>
                  <span>Aventura: {zoomedMap.campaignName || currentCampaignName}</span>
                  {zoomedMap.id === mainMapId && (
                    <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">
                      Principal
                    </span>
                  )}
                </div>
                <h3 className="text-xl font-extrabold text-amber-100 font-display mt-0.5">
                  {zoomedMap.title}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {zoomedMap.subtitle || zoomedMap.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setZoomedMapId(null)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 flex items-center justify-center">
              <img
                src={zoomedMap.imageUrl}
                alt={zoomedMap.title}
                onError={(e) => {
                  if (!e.currentTarget.src.includes('/src/assets/images/')) {
                    e.currentTarget.src = zoomedMap.imageUrl.replace('/images/', '/src/assets/images/');
                  }
                }}
                className="w-full max-h-[68vh] object-contain"
              />
            </div>

            {zoomedMap.gridLegend && zoomedMap.gridLegend.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
                {zoomedMap.gridLegend.map((item, idx) => (
                  <div key={idx} className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs space-y-1">
                    <strong className="text-amber-200 block">{item.location}</strong>
                    <p className="text-slate-400 text-[11px]">{item.description}</p>
                    {item.d6Rule && (
                      <span className="inline-block text-[10px] font-mono font-bold text-amber-400 bg-amber-950/50 px-2 py-0.5 rounded">
                        {item.d6Rule}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Print Preview Modal (Exclusively Selected Maps) */}
      {isPrintPreviewOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setIsPrintPreviewOpen(false)}
        >
          <div
            className="bg-slate-900 border border-amber-500/50 rounded-3xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-950/70">
              <div>
                <h3 className="text-lg font-extrabold text-amber-100 font-display flex items-center gap-2">
                  <FileSearch className="w-5 h-5 text-amber-400" />
                  <span>Pré-visualização de Impressão ({selectedPrintMaps.length} mapa(s))</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Apenas os mapas selecionados abaixo serão impressos, preservando proporção original e nitidez da grade.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadSelectedMapsHtml}
                  disabled={selectedPrintMaps.length === 0 || isPreparingPrint}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Baixar A4</span>
                </button>
                <button
                  type="button"
                  onClick={handlePrintSelectedMaps}
                  disabled={selectedPrintMaps.length === 0 || isPreparingPrint}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-amber-950 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{isPreparingPrint ? 'Preparando...' : 'Confirmar e Imprimir'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsPrintPreviewOpen(false)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-5 overflow-y-auto space-y-6 bg-slate-950/60">
              {selectedPrintMaps.map((m, idx) => (
                <div
                  key={m.id}
                  className="bg-white text-slate-900 rounded-2xl p-5 sm:p-6 shadow-lg border border-slate-300 space-y-4"
                >
                  <div className="border-b-2 border-slate-900 pb-2 flex items-end justify-between gap-4">
                    <div>
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800 block">
                        {m.type === 'tactical_grid' ? 'Grade Tática · Movimento 4 Casas' : 'Mapa Regional'} · Aventura: {m.campaignName || currentCampaignName}
                      </span>
                      <h4 className="text-xl font-black text-slate-950 font-display">{m.title}</h4>
                      <p className="text-xs text-slate-600">{m.subtitle || m.description}</p>
                    </div>
                    <span className="text-xs font-mono text-slate-500 shrink-0">
                      Folha {idx + 1} de {selectedPrintMaps.length}
                    </span>
                  </div>

                  <div className="rounded-xl overflow-hidden border-2 border-slate-900 bg-slate-950">
                    <img
                      src={m.imageUrl}
                      alt={m.title}
                      onError={(e) => {
                        if (!e.currentTarget.src.includes('/src/assets/images/')) {
                          e.currentTarget.src = m.imageUrl.replace('/images/', '/src/assets/images/');
                        }
                      }}
                      className="w-full h-auto max-h-[420px] object-contain mx-auto block"
                    />
                  </div>

                  {m.gridLegend && m.gridLegend.length > 0 && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 text-xs">
                      {m.gridLegend.map((item, lIdx) => (
                        <div key={lIdx} className="p-2.5 border border-slate-200 rounded-lg bg-slate-50">
                          <strong className="block text-slate-900">{item.location}</strong>
                          <p className="text-[11px] text-slate-600">{item.description}</p>
                          {item.d6Rule && (
                            <span className="inline-block mt-1 text-[10px] font-mono font-bold bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded">
                              {item.d6Rule}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
