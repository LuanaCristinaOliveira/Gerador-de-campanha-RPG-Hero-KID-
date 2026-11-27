import React, { useState } from 'react';
import { 
  Sparkles, Clock, Target, Shield, MapPin, Gift, AlertCircle, 
  ChevronRight, Bookmark, Compass, FileText, CheckCircle2, RotateCw
} from 'lucide-react';
import { Campaign, Character } from '../types/rpg';

interface CampaignViewProps {
  campaign: Campaign;
  onUpdateCampaign: (campaign: Campaign) => void;
  onRequestNewCampaignAi: () => void;
  onOpenLiveDm: () => void;
  onOpenKit?: () => void;
  playersCount?: number;
  selectedCharacters?: Character[];
}

export const CampaignView: React.FC<CampaignViewProps> = ({
  campaign,
  onUpdateCampaign,
  onRequestNewCampaignAi,
  onOpenLiveDm,
  onOpenKit,
  playersCount = 4,
  selectedCharacters = []
}) => {
  const [selectedSessionIndex, setSelectedSessionIndex] = useState<number>(0);
  const [isGeneratingContinuity, setIsGeneratingContinuity] = useState(false);
  const [continuitySummary, setContinuitySummary] = useState<string | null>(null);

  const sessions = Array.isArray(campaign?.sessions) ? campaign.sessions : [];
  const activeSession = sessions[selectedSessionIndex] || sessions[0];

  const handleGenerateContinuity = async () => {
    if (!activeSession) return;
    setIsGeneratingContinuity(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'user',
              content: `RESUMO DA CAMPANHA: Gere um RESUMO DE CONTINUIDADE oficial para a Sessão ${activeSession.sessionNumber} (${activeSession.title}) da campanha "${campaign.name}". Inclua: O que aconteceu de importante, itens em posse dos heróis mirins, pendências narrativas e como abrir a próxima sessão mantendo o entusiasmo das crianças de 10 anos!`
            }
          ],
          currentContext: { campaignName: campaign.name, session: activeSession }
        })
      });
      const data = await response.json();
      if (!response.ok || data?.error) {
        throw new Error(data?.error || 'Erro ao gerar resumo');
      }
      setContinuitySummary(data.reply || 'Resumo gerado com sucesso para os registros do Mestre!');
    } catch (err) {
      setContinuitySummary(`## Resumo de Continuidade - Sessão ${activeSession.sessionNumber}\n- As crianças superaram os testes da Sessão ${activeSession.sessionNumber} com muito trabalho em equipe!\n- Itens conquistados: ${(activeSession.rewards || []).join(', ')}.\n- Próximo passo: Seguir em direção a ${sessions[selectedSessionIndex + 1]?.locations?.[0] || 'o grande final'}!`);
    } finally {
      setIsGeneratingContinuity(false);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Hero Banner with Generated Fantasy Art */}
      <div className="relative rounded-3xl overflow-hidden border border-amber-900/30 shadow-2xl bg-slate-950">
        <div className="h-72 sm:h-80 w-full relative">
          <img
            src="/src/assets/images/hero_fantasy_quest_1794265429815.jpg"
            alt="Heróis mirins em jornada de fantasia"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
        </div>

        <div className="absolute bottom-0 inset-x-0 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-amber-400">
              <Compass className="w-4 h-4" />
              <span>Campanha Hero Kids v3.1 · {campaign.sessions.length} Sessões</span>
              <span>·</span>
              <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full text-[11px]">
                Mesa: {selectedCharacters.length}/{playersCount} criança{playersCount > 1 ? 's' : ''}
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-amber-100 tracking-tight font-display">
              {campaign.name}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
              {campaign.synopsis}
            </p>
            {selectedCharacters.length > 0 && (
              <div className="text-[11px] text-emerald-300 font-medium pt-1">
                Heróis escolhidos: {selectedCharacters.map(c => c.customName?.trim() || c.characterClass).join(' · ')}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {onOpenKit && (
              <button
                onClick={onOpenKit}
                className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-amber-950 text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer"
              >
                <Bookmark className="w-4 h-4" />
                <span>Imprimir aventura</span>
              </button>
            )}
            <button
              onClick={onRequestNewCampaignAi}
              className="px-4 py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-amber-300 text-xs font-semibold border border-amber-500/30 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Nova Campanha com IA</span>
            </button>
            <button
              onClick={onOpenLiveDm}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all border border-slate-700 cursor-pointer"
            >
              Modo Mestre Digital
            </button>
          </div>
        </div>
      </div>

      {/* World Context & Main Objective */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-2 text-amber-400 text-sm font-bold mb-3">
            <Bookmark className="w-4 h-4" />
            <h3>O Mundo & Cenário</h3>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            {campaign.worldContext}
          </p>
          <div className="mt-4 pt-3 border-t border-slate-800 text-xs text-slate-400">
            <strong>Tema:</strong> {campaign.theme}
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-2 text-amber-400 text-sm font-bold mb-3">
            <Target className="w-4 h-4" />
            <h3>Missão Central dos Jogadores</h3>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed font-medium">
            {campaign.playersGoal}
          </p>
          <div className="mt-4 pt-3 border-t border-slate-800 space-y-1.5 text-xs text-slate-400">
            <strong>Missões Secundárias:</strong>
            {campaign.sideQuests.map((sq, i) => (
              <div key={i} className="flex items-start gap-1.5 text-slate-300">
                <span className="text-amber-400">·</span>
                <span>{sq}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-2 text-amber-400 text-sm font-bold mb-3">
            <Shield className="w-4 h-4" />
            <h3>O Antagonista (Sem Violência)</h3>
          </div>
          <div className="space-y-2 text-sm text-slate-300">
            <div className="font-bold text-amber-200">{campaign.villain.name}</div>
            <p className="text-xs text-slate-400">{campaign.villain.appearance}</p>
            <div className="text-xs">
              <strong className="text-slate-300">Motivação:</strong> {campaign.villain.motivation}
            </div>
            <div className="p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-500/30 text-xs text-emerald-300">
              <strong>Caminho da Redenção:</strong> {campaign.villain.redemptionOrDefeat}
            </div>
          </div>
        </div>
      </div>

      {/* 3-Session Tabs & Detailed Planner */}
      <div className="bg-slate-900/95 border border-amber-950/40 rounded-2xl p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-800 gap-4">
          <div>
            <h2 className="text-xl font-bold text-amber-100 font-display">
              Planejamento das Sessões (Até 3 Horas Cada)
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Cada sessão possui cronograma balanceado para crianças, cenas de abertura, desafios D6 e gancho de continuidade.
            </p>
          </div>

          {/* Session Selector Buttons */}
          <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800">
            {sessions.map((sess, idx) => (
              <button
                key={sess.sessionNumber}
                onClick={() => setSelectedSessionIndex(idx)}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  selectedSessionIndex === idx
                    ? 'bg-amber-500 text-amber-950 shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Sessão {sess.sessionNumber}
              </button>
            ))}
          </div>
        </div>

        {/* Active Session Content */}
        {activeSession && (
          <div className="mt-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-slate-800/60 border border-slate-700/50">
              <div>
                <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider">
                  Sessão {activeSession.sessionNumber} de {campaign.sessions.length}
                </span>
                <h3 className="text-lg font-bold text-slate-100 mt-0.5">
                  {activeSession.title}
                </h3>
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-slate-300 bg-slate-900/80 px-3 py-2 rounded-lg border border-slate-800">
                <Clock className="w-4 h-4 text-amber-400" />
                <span>Meta narrativa: <strong>{activeSession.narrativeGoal}</strong></span>
              </div>
            </div>

            {/* Timetable guide for 3 hours */}
            <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-900/40 text-xs">
              <strong className="text-amber-300 flex items-center gap-1.5 mb-1.5">
                <Clock className="w-4 h-4" />
                Cronograma Recomendado (3h com pausa para lanche):
              </strong>
              <p className="text-slate-300 leading-relaxed font-mono">
                {activeSession.timeBreakdown}
              </p>
            </div>

            {/* Opening Scene */}
            <div className="p-5 rounded-xl bg-gradient-to-r from-slate-800/80 to-slate-900/80 border border-slate-700/70">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Cena de Abertura (Leia em voz alta para as crianças):
              </h4>
              <p className="text-sm text-slate-200 italic leading-relaxed bg-black/20 p-3 rounded-lg border border-white/5">
                "{activeSession.openingScene}"
              </p>
            </div>

            {/* Events, Challenges & NPCs Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Main Events */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
                  Eventos Principais:
                </h4>
                <div className="space-y-2">
                  {activeSession.mainEvents.map((evt, i) => (
                    <div key={i} className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 text-xs text-slate-300 leading-relaxed">
                      <span className="font-bold text-amber-400 mr-1.5">{i + 1}.</span>
                      {evt}
                    </div>
                  ))}
                </div>
              </div>

              {/* D6 Challenges */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-amber-400" />
                  Testes com Dados D6:
                </h4>
                <div className="space-y-2">
                  {activeSession.d6Challenges.map((chk, i) => (
                    <div key={i} className="p-3 rounded-lg bg-slate-950/80 border border-amber-900/30 text-xs text-amber-200/90 leading-relaxed">
                      {chk}
                    </div>
                  ))}
                </div>
              </div>

              {/* Key NPCs & Locations */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-amber-400" />
                  Locais & NPCs da Sessão:
                </h4>
                <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-2 text-xs">
                  <div>
                    <span className="text-slate-400 block font-semibold">Locais Visitados:</span>
                    <span className="text-slate-200">{activeSession.locations.join(' · ')}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-800/80">
                    <span className="text-slate-400 block font-semibold">NPCs Envolvidos:</span>
                    <span className="text-slate-200">{activeSession.keyNpcs.join(', ')}</span>
                  </div>
                </div>

                {/* Rewards */}
                <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/30 text-xs">
                  <span className="font-bold text-emerald-400 flex items-center gap-1 mb-1">
                    <Gift className="w-3.5 h-3.5" /> Recompensas da Sessão:
                  </span>
                  <div className="text-slate-300">
                    {activeSession.rewards.join(' · ')}
                  </div>
                </div>
              </div>
            </div>

            {/* Structured Hero Kids Encounters if generated */}
            {activeSession.encounters && activeSession.encounters.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5" />
                  Estrutura Modular dos Encontros (Hero Kids):
                </h4>
                <div className="grid grid-cols-1 gap-4">
                  {activeSession.encounters.map((enc, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-slate-950/90 border border-amber-500/30 space-y-2 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
                        <strong className="text-sm text-amber-200">{enc.title}</strong>
                        <span className="text-[11px] font-mono bg-amber-950/50 border border-amber-500/30 text-amber-300 px-2.5 py-0.5 rounded-lg">
                          Escala: {enc.monsterScaling}
                        </span>
                      </div>
                      <p className="text-slate-200 italic bg-black/25 p-2.5 rounded-lg border border-white/5">
                        "{enc.introReadAloud}"
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                        <div>
                          <span className="font-bold text-slate-300 block mb-1">Grade & Obstáculos:</span>
                          <ul className="list-disc pl-4 space-y-0.5 text-slate-400">
                            {enc.mapFeatures?.map((feat, fi) => <li key={fi}>{feat}</li>)}
                          </ul>
                        </div>
                        <div>
                          <span className="font-bold text-slate-300 block mb-1">Testes para os Heróis Escolhidos:</span>
                          <ul className="list-disc pl-4 space-y-0.5 text-amber-200/90">
                            {enc.skillTests?.map((tst, ti) => <li key={ti}>{tst}</li>)}
                          </ul>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-2 border-t border-slate-800/80 text-[11px]">
                        <div className="text-slate-300"><strong>Tática:</strong> {enc.tactics}</div>
                        <div className="text-emerald-300"><strong>Conclusão:</strong> {enc.conclusion}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Closing Hook */}
            <div className="p-4 rounded-xl bg-slate-950 border border-amber-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                  Gancho de Encerramento (Cliffhanger para a próxima sessão):
                </span>
                <p className="text-sm text-slate-200 italic">
                  "{activeSession.closingHook}"
                </p>
              </div>

              <button
                onClick={handleGenerateContinuity}
                disabled={isGeneratingContinuity}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 text-xs font-bold transition-all whitespace-nowrap shrink-0 flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <FileText className={`w-4 h-4 ${isGeneratingContinuity ? 'animate-spin' : ''}`} />
                <span>{isGeneratingContinuity ? 'Gerando Resumo...' : 'Gerar Resumo de Continuidade'}</span>
              </button>
            </div>

            {/* Continuity Summary Box if generated */}
            {continuitySummary && (
              <div className="p-5 rounded-2xl bg-slate-950 border border-amber-400/40 text-xs text-slate-200 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <span className="font-bold text-amber-300 text-sm flex items-center gap-2">
                    <Bookmark className="w-4 h-4" />
                    Registro de Continuidade para a Próxima Sessão
                  </span>
                  <button
                    onClick={() => setContinuitySummary(null)}
                    className="text-slate-500 hover:text-white"
                  >
                    Ocultar
                  </button>
                </div>
                <div className="whitespace-pre-wrap leading-relaxed text-slate-300 font-sans">
                  {continuitySummary}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Secrets & Future Hooks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
          <h3 className="font-bold text-sm text-amber-400 mb-3 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            Segredos do Mestre (Não conte antes da hora!)
          </h3>
          <div className="space-y-2 text-xs text-slate-300">
            {campaign.secrets.map((sec, i) => (
              <div key={i} className="p-2.5 rounded bg-slate-950/60 border border-slate-800/80">
                {sec}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
          <h3 className="font-bold text-sm text-amber-400 mb-3 flex items-center gap-2">
            <Compass className="w-4 h-4" />
            Possíveis Finais & Ganchos Futuros
          </h3>
          <div className="space-y-2 text-xs text-slate-300">
            {campaign.possibleEndings.map((end, i) => (
              <div key={i} className="p-2.5 rounded bg-slate-950/60 border border-slate-800/80">
                <strong>Final:</strong> {end}
              </div>
            ))}
            {campaign.futureHooks.map((hook, i) => (
              <div key={i} className="p-2.5 rounded bg-amber-950/20 border border-amber-900/30 text-amber-200">
                <strong>Próxima Aventura:</strong> {hook}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
