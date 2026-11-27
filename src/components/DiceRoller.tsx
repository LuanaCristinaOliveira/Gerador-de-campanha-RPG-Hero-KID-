import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Dice6, RotateCw, Shield, Swords, Sparkles, Check, X } from 'lucide-react';
import { playDiceRollSound, playSuccessChime, playGentleFailureSound } from '../utils/diceAudio';

interface RollLogItem {
  id: string;
  time: string;
  mode: 'combate' | 'pericia';
  summary: string;
  isHit: boolean;
  detail: string;
}

interface DiceRollerProps {
  onClose?: () => void;
  isModal?: boolean;
}

export const DiceRoller: React.FC<DiceRollerProps> = ({ onClose, isModal = false }) => {
  const [rollMode, setRollMode] = useState<'combate' | 'pericia'>('combate');

  // Combat Mode Pools (Hero Kids Official v3.1)
  const [attackDiceCount, setAttackDiceCount] = useState<number>(2);
  const [defenseDiceCount, setDefenseDiceCount] = useState<number>(1);
  const [attackerDice, setAttackerDice] = useState<number[]>([5, 2]);
  const [defenderDice, setDefenderDice] = useState<number[]>([4]);

  // Skill Test Mode (Hero Kids Official v3.1: 1 base + Característica (0-3) + 1 se Habilidade/Item)
  const [characteristicDice, setCharacteristicDice] = useState<number>(2); // 0 a 3
  const [hasSkillOrItem, setHasSkillOrItem] = useState<boolean>(true); // +1 dado
  const [skillTarget, setSkillTarget] = useState<number>(5); // Fácil 4, Normal 5, Difícil 6
  const [skillDice, setSkillDice] = useState<number[]>([5, 3, 2, 4]);

  const totalSkillDice = 1 + characteristicDice + (hasSkillOrItem ? 1 : 0);

  const [isRolling, setIsRolling] = useState(false);
  const [lastResult, setLastResult] = useState<{
    title: string;
    description: string;
    isHit: boolean;
    highestAttacker?: number;
    highestDefender?: number;
  } | null>({
    title: 'Acertou o Ataque! (1 de Dano)',
    description:
      'Maior dado do ataque (5) superou a armadura (4)! Empates favorecem o atacante e causam 1 de dano.',
    isHit: true,
    highestAttacker: 5,
    highestDefender: 4
  });

  const [history, setHistory] = useState<RollLogItem[]>([]);

  const rollHeroKids = () => {
    if (isRolling) return;
    setIsRolling(true);
    playDiceRollSound();

    let count = 0;
    const interval = setInterval(() => {
      count++;
      if (rollMode === 'combate') {
        setAttackerDice(
          Array.from({ length: attackDiceCount }, () => Math.floor(Math.random() * 6) + 1)
        );
        setDefenderDice(
          Array.from({ length: defenseDiceCount }, () => Math.floor(Math.random() * 6) + 1)
        );
      } else {
        setSkillDice(
          Array.from({ length: totalSkillDice }, () => Math.floor(Math.random() * 6) + 1)
        );
      }

      if (count > 8) {
        clearInterval(interval);
        finalizeHeroKidsRoll();
      }
    }, 60);
  };

  const finalizeHeroKidsRoll = () => {
    setIsRolling(false);

    if (rollMode === 'combate') {
      const finalAttacker = Array.from(
        { length: attackDiceCount },
        () => Math.floor(Math.random() * 6) + 1
      );
      const finalDefender = Array.from(
        { length: defenseDiceCount },
        () => Math.floor(Math.random() * 6) + 1
      );
      setAttackerDice(finalAttacker);
      setDefenderDice(finalDefender);

      const highAttacker = Math.max(...finalAttacker);
      const highDefender = Math.max(...finalDefender);

      // Hero Kids Core Rule: Attacker wins ties!
      const isHit = highAttacker >= highDefender;

      if (isHit) {
        playSuccessChime();
        if (highAttacker === 6) {
          confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
        }
      } else {
        playGentleFailureSound();
      }

      const res = {
        title: isHit
          ? highAttacker === highDefender
            ? 'Acertou no Empate! (1 de Dano)'
            : 'Acertou o Ataque! (1 de Dano)'
          : 'A Armadura Bloqueou!',
        description: isHit
          ? `Maior dado de ataque (${highAttacker}) superou ou empatou com a armadura (${highDefender}). O alvo marca 1 caixa de saúde!`
          : `Maior dado de armadura (${highDefender}) superou o ataque (${highAttacker}). Nenhum dano causado.`,
        isHit,
        highestAttacker: highAttacker,
        highestDefender: highDefender
      };

      setLastResult(res);

      const log: RollLogItem = {
        id: Math.random().toString(36).substring(2, 9),
        time: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        }),
        mode: 'combate',
        summary: isHit
          ? `ACERTOU (${highAttacker} vs ${highDefender})`
          : `BLOQUEADO (${highAttacker} vs ${highDefender})`,
        isHit,
        detail: `Ataque: [${finalAttacker.join(', ')}] vs Armadura: [${finalDefender.join(', ')}]`
      };
      setHistory((prev) => [log, ...prev.slice(0, 5)]);
    } else {
      // Official Skill Test Mode: 1 base + Característica + 1 (Habilidade/Item) vs 4 (Fácil) / 5 (Normal) / 6 (Difícil)
      const finalSkill = Array.from(
        { length: totalSkillDice },
        () => Math.floor(Math.random() * 6) + 1
      );
      setSkillDice(finalSkill);

      const highSkill = Math.max(...finalSkill);
      const isSuccess = highSkill >= skillTarget;
      const diffLabel = skillTarget === 4 ? 'Fácil (4)' : skillTarget === 5 ? 'Normal (5)' : 'Difícil (6)';

      if (isSuccess) {
        playSuccessChime();
        if (highSkill === 6) {
          confetti({ particleCount: 40, spread: 50, origin: { y: 0.7 } });
        }
      } else {
        playGentleFailureSound();
      }

      const res = {
        title: isSuccess ? 'Sucesso no Teste de Habilidade!' : 'Não Passou Desta Vez!',
        description: isSuccess
          ? `Maior dado (${highSkill}) atingiu a dificuldade ${diffLabel}! O herói supera o desafio!`
          : `Maior dado (${highSkill}) ficou abaixo da dificuldade ${diffLabel}. O Mestre cria uma complicação divertida ou outro caminho!`,
        isHit: isSuccess,
        highestAttacker: highSkill
      };

      setLastResult(res);

      const log: RollLogItem = {
        id: Math.random().toString(36).substring(2, 9),
        time: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        }),
        mode: 'pericia',
        summary: isSuccess ? `SUCESSO (Tirou ${highSkill})` : `FALHA (Tirou ${highSkill})`,
        isHit: isSuccess,
        detail: `${totalSkillDice}d6 [${finalSkill.join(', ')}] vs ${diffLabel}`
      };
      setHistory((prev) => [log, ...prev.slice(0, 5)]);
    }
  };

  const renderPipDie = (val: number, isWinner: boolean, colorTheme: 'attacker' | 'defender') => {
    const pipPositions: Record<number, number[]> = {
      1: [4],
      2: [0, 8],
      3: [0, 4, 8],
      4: [0, 2, 6, 8],
      5: [0, 2, 4, 6, 8],
      6: [0, 2, 3, 5, 6, 8]
    };
    const activePips = pipPositions[val] || [4];

    return (
      <div
        className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl shadow-lg p-2 grid grid-cols-3 grid-rows-3 gap-1 border-2 transition-all ${
          colorTheme === 'attacker'
            ? isWinner
              ? 'bg-amber-100 border-amber-500 ring-4 ring-amber-400/50 scale-105'
              : 'bg-amber-50/80 border-amber-300 opacity-80'
            : isWinner
              ? 'bg-blue-100 border-blue-500 ring-4 ring-blue-400/50 scale-105'
              : 'bg-blue-50/80 border-blue-300 opacity-80'
        }`}
      >
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} className="flex items-center justify-center">
            {activePips.includes(i) && (
              <span
                className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full ${
                  colorTheme === 'attacker' ? 'bg-amber-950' : 'bg-blue-950'
                }`}
              />
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div
      className={`bg-slate-900 border-2 border-amber-900/50 rounded-3xl p-6 text-slate-100 shadow-2xl ${
        isModal ? 'max-w-xl w-full mx-auto' : ''
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Dice6 className="w-5 h-5 text-amber-400" />
          <h3 className="font-bold text-lg text-amber-100 font-display">
            Rolador Oficial Hero Kids v3.1
          </h3>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-xs px-2.5 py-1 rounded bg-slate-800 cursor-pointer"
          >
            Fechar
          </button>
        )}
      </div>

      {/* Mode Switch: Combate vs Teste de Habilidade */}
      <div className="grid grid-cols-2 gap-2 mt-4 bg-slate-950 p-1.5 rounded-xl border border-slate-800 text-xs">
        <button
          onClick={() => setRollMode('combate')}
          className={`py-2 px-3 rounded-lg font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            rollMode === 'combate'
              ? 'bg-amber-500 text-amber-950 shadow-md'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Swords className="w-4 h-4" />
          <span>Combate (Ataque vs Armadura)</span>
        </button>

        <button
          onClick={() => setRollMode('pericia')}
          className={`py-2 px-3 rounded-lg font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            rollMode === 'pericia'
              ? 'bg-amber-500 text-amber-950 shadow-md'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Teste de Habilidade (4/5/6)</span>
        </button>
      </div>

      {/* Hero Kids Official Rule reminder banner */}
      <div className="mt-3 p-2.5 rounded-xl bg-amber-950/20 border border-amber-900/40 text-[11px] text-amber-200 flex items-center gap-2">
        <span className="font-bold text-amber-400 uppercase tracking-wider shrink-0">
          Regra v3.1:
        </span>
        <span>
          {rollMode === 'combate'
            ? 'Nunca some os dados! Compare apenas o MAIOR DADO. Empate acerta! (-1d6 só se Caído ou À Distância adjacente)'
            : 'Fórmula oficial: 1 dado base + Característica relevante + 1 se tiver Habilidade ou Item relevante.'}
        </span>
      </div>

      {/* Controls based on mode */}
      {rollMode === 'combate' ? (
        <div className="mt-4 grid grid-cols-2 gap-4">
          <div className="p-3 rounded-xl bg-slate-950 border border-amber-500/30 text-xs space-y-2">
            <span className="font-bold text-amber-400 flex items-center gap-1">
              <Swords className="w-3.5 h-3.5" /> Dados do Atacante:
            </span>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4].map((d) => (
                <button
                  key={d}
                  onClick={() => setAttackDiceCount(d)}
                  className={`flex-1 py-1.5 rounded-lg font-bold text-xs cursor-pointer ${
                    attackDiceCount === d
                      ? 'bg-amber-500 text-amber-950'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {d}d6
                </button>
              ))}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-blue-500/30 text-xs space-y-2">
            <span className="font-bold text-blue-400 flex items-center gap-1">
              <Shield className="w-3.5 h-3.5" /> Armadura do Defensor:
            </span>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3].map((d) => (
                <button
                  key={d}
                  onClick={() => setDefenseDiceCount(d)}
                  className={`flex-1 py-1.5 rounded-lg font-bold text-xs cursor-pointer ${
                    defenseDiceCount === d
                      ? 'bg-blue-500 text-white'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {d}d6
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-2">
              <span className="font-bold text-amber-300 block">
                Característica (Força / Destreza / Int.):
              </span>
              <div className="flex items-center gap-1.5">
                {[0, 1, 2, 3].map((d) => (
                  <button
                    key={d}
                    onClick={() => setCharacteristicDice(d)}
                    className={`flex-1 py-1.5 rounded-lg font-bold text-xs cursor-pointer ${
                      characteristicDice === d
                        ? 'bg-amber-500 text-amber-950'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    +{d}d6
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-2">
              <span className="font-bold text-slate-300 block">Dificuldade Oficial:</span>
              <div className="flex items-center gap-1.5">
                {[
                  { target: 4, label: 'Fácil (4+)' },
                  { target: 5, label: 'Normal (5+)' },
                  { target: 6, label: 'Difícil (6)' }
                ].map((opt) => (
                  <button
                    key={opt.target}
                    onClick={() => setSkillTarget(opt.target)}
                    className={`flex-1 py-1.5 rounded-lg font-bold text-[11px] cursor-pointer ${
                      skillTarget === opt.target
                        ? 'bg-amber-500 text-amber-950'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <label className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs cursor-pointer">
            <span className="text-slate-200 font-semibold">
              Possui Habilidade ou Item de Inventário relevante? (+1 dado)
            </span>
            <input
              type="checkbox"
              checked={hasSkillOrItem}
              onChange={(e) => setHasSkillOrItem(e.target.checked)}
              className="w-4 h-4 accent-amber-500 cursor-pointer"
            />
          </label>
        </div>
      )}

      {/* Visual Dice Comparison Arena */}
      <div className="my-5 p-5 bg-slate-950 rounded-2xl border border-slate-800 flex flex-col items-center justify-center">
        {rollMode === 'combate' ? (
          <div className="w-full flex items-center justify-around gap-4 flex-wrap">
            <div className="flex flex-col items-center gap-2">
              <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
                Ataque ({attackDiceCount}d6)
              </span>
              <div className="flex gap-2 flex-wrap justify-center">
                {attackerDice.map((val, idx) => (
                  <div key={idx} className="flex flex-col items-center">
                    {renderPipDie(val, val === Math.max(...attackerDice), 'attacker')}
                    <span className="text-[10px] font-mono mt-1 text-amber-300 font-bold">
                      {val}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="text-xl font-black text-slate-600 font-display">VS</div>

            <div className="flex flex-col items-center gap-2">
              <span className="text-[11px] font-bold text-blue-400 uppercase tracking-wider">
                Armadura ({defenseDiceCount}d6)
              </span>
              <div className="flex gap-2 flex-wrap justify-center">
                {defenderDice.map((val, idx) => (
                  <div key={idx} className="flex flex-col items-center">
                    {renderPipDie(val, val === Math.max(...defenderDice), 'defender')}
                    <span className="text-[10px] font-mono mt-1 text-blue-300 font-bold">
                      {val}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <span className="text-xs font-bold text-amber-400 text-center">
              Total: {totalSkillDice}d6 (1 base + {characteristicDice} Característica
              {hasSkillOrItem ? ' + 1 Habilidade/Item' : ''}) · Meta: {skillTarget}+
            </span>
            <div className="flex gap-2.5 flex-wrap justify-center">
              {skillDice.slice(0, totalSkillDice).map((val, idx) => (
                <div key={idx} className="flex flex-col items-center">
                  {renderPipDie(
                    val,
                    val === Math.max(...skillDice.slice(0, totalSkillDice)),
                    'attacker'
                  )}
                  <span className="text-xs font-mono font-bold mt-1 text-amber-300">{val}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Roll Button */}
        <button
          onClick={rollHeroKids}
          disabled={isRolling}
          className="mt-6 flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-amber-950 font-extrabold text-sm rounded-xl shadow-lg shadow-amber-900/30 cursor-pointer disabled:opacity-50 transition-all active:scale-95"
        >
          <RotateCw className={`w-4 h-4 ${isRolling ? 'animate-spin' : ''}`} />
          <span>{isRolling ? 'Rolando os dados...' : 'ROLAR DADOS HERO KIDS'}</span>
        </button>
      </div>

      {/* Outcome Card */}
      {lastResult && (
        <div
          className={`p-4 rounded-xl border text-xs transition-all ${
            lastResult.isHit
              ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200'
              : 'bg-rose-950/40 border-rose-500/50 text-rose-200'
          }`}
        >
          <div className="flex items-center justify-between font-bold text-sm mb-1">
            <span className="flex items-center gap-1.5">
              {lastResult.isHit ? (
                <Check className="w-4 h-4 text-emerald-400" />
              ) : (
                <X className="w-4 h-4 text-rose-400" />
              )}
              {lastResult.title}
            </span>
            {lastResult.highestAttacker && (
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-black/40">
                Maior Dado: {lastResult.highestAttacker}
              </span>
            )}
          </div>
          <p className="leading-relaxed opacity-90">{lastResult.description}</p>
        </div>
      )}

      {/* History */}
      {history.length > 0 && (
        <div className="mt-4 pt-3 border-t border-slate-800">
          <span className="text-[11px] font-bold text-slate-400 block mb-1.5">
            Últimas Rolagens:
          </span>
          <div className="space-y-1 max-h-28 overflow-y-auto pr-1">
            {history.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between text-[11px] py-1 px-2.5 rounded bg-slate-800/60 text-slate-300"
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-slate-500">{item.time}</span>
                  <span className="text-slate-400">{item.detail}</span>
                </div>
                <span className={`font-bold ${item.isHit ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {item.summary}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
