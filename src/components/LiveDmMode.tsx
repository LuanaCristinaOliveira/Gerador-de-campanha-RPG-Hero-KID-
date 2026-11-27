import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Clock,
  Sparkles,
  Send,
  Dice6,
  Coffee,
  Flame,
  RefreshCw
} from 'lucide-react';
import { Character, Creature } from '../types/rpg';
import { DiceRoller } from './DiceRoller';

interface LiveDmModeProps {
  characters: Character[];
  creatures: Creature[];
  onUpdateCharacter: (character: Character) => void;
  selectedHeroIds?: string[];
}

export const LiveDmMode: React.FC<LiveDmModeProps> = ({
  characters,
  creatures,
  onUpdateCharacter,
  selectedHeroIds
}) => {
  const [showAllCharacters, setShowAllCharacters] = useState(false);
  // 3-hour timer (180 minutes = 10800 seconds)
  const [secondsLeft, setSecondsLeft] = useState<number>(10800);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  const displayedCharacters =
    !showAllCharacters && selectedHeroIds && selectedHeroIds.length > 0
      ? characters.filter((c) => selectedHeroIds.includes(c.id))
      : characters;

  // Active encounter
  const [activeEncounterCreature, setActiveEncounterCreature] = useState<Creature | null>(
    creatures[0] || null
  );
  const [creatureHp, setCreatureHp] = useState<number>(creatures[0]?.hp || 2);

  // Quick Improv / Panic State
  const [customQuery, setCustomQuery] = useState('');
  const [improvAnswer, setImprovAnswer] = useState<string | null>(null);
  const [isLoadingImprov, setIsLoadingImprov] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, secondsLeft]);

  const formatTime = (secs: number) => {
    const hrs = Math.floor(secs / 3600);
    const mins = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${hrs}h ${mins.toString().padStart(2, '0')}m ${s.toString().padStart(2, '0')}s`;
  };

  const handleHealOne = (char: Character) => {
    const newHp = Math.min(char.maxHp || 3, char.currentHp + 1);
    onUpdateCharacter({ ...char, currentHp: newHp });
  };

  const handleFullPotion = (char: Character) => {
    onUpdateCharacter({ ...char, currentHp: char.maxHp || 3 });
  };

  const handleQuickPanic = async (actionType: string, defaultSituation: string) => {
    setIsLoadingImprov(true);
    setImprovAnswer(null);
    try {
      const response = await fetch('/api/improvise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actionType,
          situation: customQuery || defaultSituation
        })
      });
      const data = await response.json();
      if (!response.ok || data?.error || !data?.result) {
        throw new Error(data?.error || 'Falha na improvisação');
      }
      setImprovAnswer(data.result);
    } catch (err) {
      setImprovAnswer(`🎲 Regras Rápidas Hero Kids v3.1 (Build 121):
1. Combate: Atacante rola sua reserva vs Armadura do defensor. O MAIOR dado individual vence (empate acerta e causa 1 de dano).
2. Caixas de Saúde: Machucado (1º dano) e Ferido (2º dano) NÃO dão penalidade! O 3º golpe marca Nocauteado.
3. Penalidade de -1 dado: só quando Caído (Derrubado) ou ataque À Distância em alvo adjacente.
4. Poção de Cura restaura SAÚDE COMPLETA! Toque de Cura / Descanso Curto remove 1 dano.`);
    } finally {
      setIsLoadingImprov(false);
    }
  };

  // Hero Kids v3.1: 3=Saudável, 2=Machucado (sem penalidade), 1=Ferido (sem penalidade), 0=Nocauteado
  const getDamageBadge = (hp: number) => {
    if (hp >= 3)
      return {
        label: 'Saudável',
        bg: 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40'
      };
    if (hp === 2)
      return {
        label: 'Machucado (Sem pen.)',
        bg: 'bg-amber-950/60 text-amber-300 border-amber-500/40'
      };
    if (hp === 1)
      return {
        label: 'Ferido (Sem pen.)',
        bg: 'bg-orange-950/60 text-orange-300 border-orange-500/40'
      };
    return {
      label: 'Nocauteado (KO)',
      bg: 'bg-rose-950/60 text-rose-300 border-rose-500/40'
    };
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Cockpit Bar with 3-Hour Timer */}
      <div className="bg-slate-900/95 border-2 border-amber-500/40 rounded-3xl p-6 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
            <Flame className="w-4 h-4" />
            <span>Mesa de Jogo Ao Vivo · Sistema Oficial Hero Kids v3.1</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-amber-100 font-display mt-0.5">
            Modo Mestre em Tempo Real
          </h1>
        </div>

        {/* Timer Control */}
        <div className="flex items-center gap-4 bg-slate-950 p-3 rounded-2xl border border-slate-800">
          <Clock className="w-5 h-5 text-amber-400" />
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              Tempo de Sessão (Meta: 3h)
            </span>
            <span className="text-xl font-mono font-extrabold text-amber-200">
              {formatTime(secondsLeft)}
            </span>
          </div>

          <div className="flex items-center gap-1.5 ml-2">
            <button
              onClick={() => setIsTimerRunning(!isTimerRunning)}
              className={`p-2 rounded-xl font-bold transition-all cursor-pointer ${
                isTimerRunning
                  ? 'bg-amber-500 text-amber-950'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white'
              }`}
              title={isTimerRunning ? 'Pausar Cronômetro' : 'Iniciar Sessão'}
            >
              {isTimerRunning ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4 fill-current" />
              )}
            </button>
            <button
              onClick={() => {
                setIsTimerRunning(false);
                setSecondsLeft(10800);
              }}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
              title="Reiniciar 3 Horas"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-2 px-3 py-2 bg-amber-950/30 border border-amber-900/40 rounded-xl text-xs text-amber-300">
          <Coffee className="w-4 h-4 text-amber-400" />
          <span>Dica Hero Kids: Intervalo para lanche aos 90 min!</span>
        </div>
      </div>

      {/* Main Live DM Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Live Party HP Tracker */}
        <div className="space-y-4">
          <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3 gap-2">
              <h3 className="font-bold text-sm text-amber-200">
                Heróis na Mesa ({displayedCharacters.length}):
              </h3>
              {selectedHeroIds && selectedHeroIds.length > 0 && (
                <button
                  onClick={() => setShowAllCharacters(!showAllCharacters)}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
                >
                  {showAllCharacters ? 'Só Escolhidos' : `Ver Todos (${characters.length})`}
                </button>
              )}
            </div>

            <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
              {displayedCharacters.map((char) => {
                const badge = getDamageBadge(char.currentHp);
                const heroLabel = char.customName?.trim() || char.characterClass;
                return (
                  <div
                    key={char.id}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="truncate">
                        <span className="text-xs font-bold text-slate-200 block truncate">
                          {heroLabel}
                        </span>
                        <span className="text-[11px] text-amber-400">
                          {char.characterClass} · Armadura: {char.combatPools?.armor || 1}d6 · Mov:{' '}
                          {char.movement || 4}
                        </span>
                      </div>

                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${badge.bg}`}
                      >
                        {badge.label}
                      </span>
                    </div>

                    {/* 3 Damage boxes toggle */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 gap-2">
                      <div className="flex items-center gap-1">
                        {[
                          { label: 'M', title: '1º dano: Machucado (sem penalidade)', hpIfMarked: 2, marked: char.currentHp <= 2 },
                          { label: 'F', title: '2º dano: Ferido (sem penalidade)', hpIfMarked: 1, marked: char.currentHp <= 1 },
                          { label: 'KO', title: '3º dano: Nocauteado', hpIfMarked: 0, marked: char.currentHp <= 0 }
                        ].map((box, idx) => (
                          <button
                            key={idx}
                            onClick={() =>
                              onUpdateCharacter({
                                ...char,
                                currentHp: box.marked ? box.hpIfMarked + 1 : box.hpIfMarked
                              })
                            }
                            className={`px-2 h-7 rounded-lg font-bold text-[11px] flex items-center justify-center transition-all cursor-pointer ${
                              box.marked
                                ? idx === 2
                                  ? 'bg-rose-600 text-white'
                                  : 'bg-amber-600 text-white'
                                : 'bg-slate-900 border border-slate-700 text-slate-400'
                            }`}
                            title={box.title}
                          >
                            {box.marked ? '✕ ' : ''}
                            {box.label}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleHealOne(char)}
                          className="text-[10px] px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold cursor-pointer"
                          title="Toque de Cura ou Descanso Curto (+1 saúde)"
                        >
                          +1 Cura
                        </button>
                        <button
                          onClick={() => handleFullPotion(char)}
                          className="text-[10px] px-2 py-1 rounded bg-rose-950/70 hover:bg-rose-900 text-rose-200 border border-rose-500/40 font-semibold cursor-pointer"
                          title="Poção de Cura oficial: restaura saúde completa!"
                        >
                          Poção 100%
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Opponent/Encounter Card */}
          {activeEncounterCreature && (
            <div className="bg-slate-900/95 border border-rose-900/40 rounded-2xl p-5 shadow-xl">
              <div className="flex items-center justify-between mb-3 gap-2">
                <span className="text-xs font-bold text-rose-400 uppercase tracking-wider">
                  Encontro Ativo / Monstro
                </span>
                <select
                  value={activeEncounterCreature.id}
                  onChange={(e) => {
                    const found = creatures.find((c) => c.id === e.target.value);
                    if (found) {
                      setActiveEncounterCreature(found);
                      setCreatureHp(found.hp);
                    }
                  }}
                  className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-slate-300 max-w-[180px]"
                >
                  {creatures.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.hp} {c.hp === 1 ? 'caixa' : 'caixas'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-sm text-slate-100">
                      {activeEncounterCreature.name}
                    </h4>
                    <span className="text-[10px] text-amber-400">
                      Armadura: {activeEncounterCreature.combatPools?.armor || 1}d6 · Mov:{' '}
                      {activeEncounterCreature.movement || 4} casas
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setCreatureHp((prev) => Math.max(0, prev - 1))}
                      className="w-6 h-6 rounded bg-rose-900 text-rose-200 text-xs font-bold cursor-pointer"
                      title="Marcar 1 dano no monstro"
                    >
                      -1
                    </button>
                    <span className="text-xs font-mono font-bold text-amber-300 px-1">
                      {creatureHp} / {activeEncounterCreature.hp}
                    </span>
                    <button
                      onClick={() =>
                        setCreatureHp((prev) => Math.min(activeEncounterCreature.hp, prev + 1))
                      }
                      className="w-6 h-6 rounded bg-emerald-900 text-emerald-200 text-xs font-bold cursor-pointer"
                      title="Recuperar"
                    >
                      +1
                    </button>
                  </div>
                </div>

                <p className="text-[11px] text-slate-300">
                  <strong>Ataque:</strong> {activeEncounterCreature.normalAttack}
                </p>
                <div className="p-2 rounded bg-emerald-950/20 border border-emerald-500/20 text-[11px] text-emerald-300">
                  <strong>Solução Pacífica:</strong>{' '}
                  {activeEncounterCreature.peacefulSolutions[0]}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Center & Right Columns: Instant GM Emergency & Hero Kids Dice */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Panic Action Buttons */}
          <div className="bg-slate-900/95 border border-amber-950/40 rounded-2xl p-6 shadow-xl">
            <h3 className="text-sm font-bold text-amber-300 mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              Botões de Resposta Rápida do Mestre (Hero Kids v3.1 em Segundos):
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <button
                onClick={() =>
                  handleQuickPanic(
                    'Criar NPC Hero Kids',
                    'As crianças bateram numa porta em Vale Brecken. Crie um NPC acolhedor com fala marcante e uma pista.'
                  )
                }
                className="p-3 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-left border border-slate-700/60 transition-all text-xs text-slate-200 font-semibold cursor-pointer"
              >
                👤 Criar NPC em 5s
              </button>

              <button
                onClick={() =>
                  handleQuickPanic(
                    'Teste de Habilidade Hero Kids',
                    'Uma criança tentou uma ação criativa fora de combate. Indique a Característica + Habilidade/Item relevante e a dificuldade (Fácil 4, Normal 5 ou Difícil 6).'
                  )
                }
                className="p-3 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-left border border-slate-700/60 transition-all text-xs text-slate-200 font-semibold cursor-pointer"
              >
                🤪 Teste Criativo (v3.1)
              </button>

              <button
                onClick={() =>
                  handleQuickPanic(
                    'Enigma em Rima',
                    'Preciso de um enigma fácil para crianças resolverem com Intuição ou Conhecimento (dificuldade Fácil 4 ou Normal 5).'
                  )
                }
                className="p-3 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-left border border-slate-700/60 transition-all text-xs text-slate-200 font-semibold cursor-pointer"
              >
                🧩 Enigma em Rima
              </button>

              <button
                onClick={() =>
                  handleQuickPanic(
                    'Herói Nocauteado',
                    'Um herói marcou a 3ª caixa (Nocauteado). Explique rapidamente como um aliado adjacente usa Poção de Cura (saúde completa) ou Toque de Cura (remove 1 dano).'
                  )
                }
                className="p-3 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-left border border-slate-700/60 transition-all text-xs text-slate-200 font-semibold cursor-pointer"
              >
                ❤️ Herói Nocauteado (Salvar)
              </button>

              <button
                onClick={() =>
                  handleQuickPanic(
                    'Tesouro Hero Kids',
                    'As crianças abriram um baú. Sugira uma recompensa seguindo Hero Kids v3.1 (Poção de Cura, Ervas, Ouro, Corda ou item de aventura).'
                  )
                }
                className="p-3 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-left border border-slate-700/60 transition-all text-xs text-slate-200 font-semibold cursor-pointer"
              >
                🎁 Tesouro & Poções
              </button>

              <button
                onClick={() =>
                  handleQuickPanic(
                    'Resolver sem Combate',
                    'O grupo quer convencer ou distrair o monstro sem lutar. Como resolver com Persuasão, Comida ou Intuição?'
                  )
                }
                className="p-3 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-left border border-slate-700/60 transition-all text-xs text-slate-200 font-semibold cursor-pointer"
              >
                🕊️ Resolver sem Bater
              </button>
            </div>

            {/* Custom Query Input */}
            <div className="mt-4 flex gap-2">
              <input
                type="text"
                placeholder="Ou digite o que aconteceu na mesa... (Ex: 'O arqueiro está adjacente ao duende')"
                value={customQuery}
                onChange={(e) => setCustomQuery(e.target.value)}
                onKeyDown={(e) =>
                  e.key === 'Enter' && handleQuickPanic('Situação Personalizada', customQuery)
                }
                className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
              />
              <button
                onClick={() => handleQuickPanic('Situação Personalizada', customQuery)}
                disabled={isLoadingImprov}
                className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-amber-950 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
              >
                {isLoadingImprov ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>Perguntar</span>
              </button>
            </div>

            {/* Improv Answer Banner */}
            {improvAnswer && (
              <div className="mt-4 p-4 rounded-xl bg-slate-950 border border-amber-400/50 text-xs text-slate-200 space-y-2">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <span className="font-bold text-amber-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> Orientação Oficial Hero Kids v3.1:
                  </span>
                  <button
                    onClick={() => setImprovAnswer(null)}
                    className="text-slate-500 hover:text-white cursor-pointer"
                  >
                    Fechar
                  </button>
                </div>
                <div className="whitespace-pre-wrap leading-relaxed">{improvAnswer}</div>
              </div>
            )}
          </div>

          {/* Integrated Hero Kids Dice Roller */}
          <DiceRoller />
        </div>
      </div>
    </div>
  );
};
