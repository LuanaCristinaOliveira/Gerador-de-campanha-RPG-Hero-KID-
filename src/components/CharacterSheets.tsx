import React, { useState } from 'react';
import {
  Users,
  Sparkles,
  Heart,
  Shield,
  Zap,
  Sword,
  Wand2,
  Printer,
  Footprints,
  BookOpen,
  Pencil,
  Check
} from 'lucide-react';
import { Character } from '../types/rpg';

interface CharacterSheetsProps {
  characters: Character[];
  onUpdateCharacter: (character: Character) => void;
  onAddCharacter: (character: Character) => void;
  onRequestNewAiCharacter: () => void;
  playersCount?: number;
  selectedHeroIds?: string[];
  onToggleHeroSelection?: (heroId: string) => void;
}

export const CharacterSheets: React.FC<CharacterSheetsProps> = ({
  characters,
  onUpdateCharacter,
  onRequestNewAiCharacter,
  playersCount = 4,
  selectedHeroIds = [],
  onToggleHeroSelection
}) => {
  const [selectedCharacterId, setSelectedCharacterId] = useState<string>(characters[0]?.id || '');
  const [selectionLimitHint, setSelectionLimitHint] = useState(false);

  const selectedChar = characters.find((c) => c.id === selectedCharacterId) || characters[0];

  const handlePrint = () => {
    try {
      window.print();
    } catch (err) {
      console.warn('window.print() error in iframe:', err);
    }
  };

  // Hero Kids v3.1 (Build 121): 3 boxes (Machucado, Ferido, Nocauteado) — NO penalty on Machucado/Ferido!
  const getDamageState = (currentHp: number) => {
    if (currentHp >= 3)
      return {
        label: 'Saudável (0 danos)',
        color: 'text-emerald-400 bg-emerald-950/40 border-emerald-500/50',
        penalty: 'Sem penalidades'
      };
    if (currentHp === 2)
      return {
        label: 'Machucado (1º dano)',
        color: 'text-amber-400 bg-amber-950/40 border-amber-500/50',
        penalty: 'Sem penalidade! (Leva 2 golpes sem penalidade)'
      };
    if (currentHp === 1)
      return {
        label: 'Ferido (2º dano)',
        color: 'text-orange-400 bg-orange-950/40 border-orange-500/50',
        penalty: 'Sem penalidade! (Próximo golpe nocauteia)'
      };
    return {
      label: 'Nocauteado (3º dano)',
      color: 'text-rose-400 bg-rose-950/40 border-rose-500',
      penalty: 'Inconsciente até receber Poção de Cura, Toque de Cura ou Descanso'
    };
  };

  const displayTitle = (char: Character) =>
    char.customName?.trim()
      ? `${char.customName.trim()} (${char.characterClass})`
      : char.name;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top action header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-4 no-print">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
            <Users className="w-4 h-4" />
            <span>Hero Kids v3.1 (Build 121) · Fichas Pré-Definidas Prontas para Jogar</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-amber-100 font-display">
            Fichas Oficiais dos Heróis
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            A criança escolhe uma ficha pronta (regra dos 4 dados) e personaliza nome, aparência e anotações livremente.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4 text-amber-400" />
            <span>Imprimir Ficha Atual</span>
          </button>

          <button
            onClick={onRequestNewAiCharacter}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-amber-950 text-xs font-bold transition-all shadow-md shadow-amber-900/30 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Criar Novo Herói com IA</span>
          </button>
        </div>
      </div>

      {/* Party Manual Selection Status Bar */}
      {onToggleHeroSelection && (
        <div className="no-print p-4 rounded-2xl bg-slate-900/90 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5 text-xs">
            <div className="font-bold text-amber-200 flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-400" />
              <span>
                Heróis Escolhidos para a Mesa e Impressão: {selectedHeroIds.length} de {playersCount} criança{playersCount > 1 ? 's' : ''}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Marque apenas os {playersCount} arquétipos que as crianças vão usar (no Kit do Mestre você pode ajustar a quantidade de crianças e imprimir só essas folhas).
            </p>
            {selectionLimitHint && (
              <p className="text-[11px] text-amber-400 font-semibold">
                Limite de {playersCount} criança(s) atingido! Desmarque um herói selecionado para trocar ou ajuste o nº de participantes no Kit do Mestre.
              </p>
            )}
          </div>
          <div className="text-[11px] font-mono bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 px-3 py-1.5 rounded-xl shrink-0">
            Economia: {Math.max(0, characters.length - selectedHeroIds.length)} folha(s) A4 poupada(s)
          </div>
        </div>
      )}

      {/* Character Selector Cards (10 arquétipos oficiais v3.1) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 no-print">
        {characters.map((char) => {
          const isSelected = char.id === selectedChar?.id;
          const isInParty = selectedHeroIds.includes(char.id);
          const status = getDamageState(char.currentHp);

          return (
            <div
              key={char.id}
              onClick={() => setSelectedCharacterId(char.id)}
              className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'bg-amber-950/40 border-amber-500 ring-2 ring-amber-400/30 shadow-lg'
                  : isInParty
                  ? 'bg-emerald-950/20 border-emerald-500/40 hover:border-emerald-400'
                  : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[10px] font-bold text-amber-400 truncate">
                    {char.species}
                  </span>
                  {onToggleHeroSelection && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!isInParty && selectedHeroIds.length >= playersCount) {
                          setSelectionLimitHint(true);
                          return;
                        }
                        setSelectionLimitHint(false);
                        onToggleHeroSelection(char.id);
                      }}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border flex items-center gap-1 cursor-pointer shrink-0 transition-all ${
                        isInParty
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                          : 'bg-slate-950 border-slate-700 text-slate-400 hover:text-white hover:border-slate-500'
                      }`}
                    >
                      {isInParty ? <><Check className="w-3 h-3" /> Na Mesa</> : '+ Selecionar'}
                    </button>
                  )}
                </div>
                <h3 className="font-bold text-xs sm:text-sm text-slate-100 truncate mt-0.5 font-display">
                  {char.customName?.trim() || char.characterClass}
                </h3>
                {!char.customName?.trim() && (
                  <span className="text-[10px] text-slate-400 italic block">
                    Nome livre p/ criança
                  </span>
                )}
              </div>

              {/* Hero Kids 3 Health Boxes quick preview */}
              <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <div className="flex items-center gap-1">
                  {[
                    { label: 'Machucado', marked: char.currentHp <= 2 },
                    { label: 'Ferido', marked: char.currentHp <= 1 },
                    { label: 'Nocauteado', marked: char.currentHp <= 0 }
                  ].map((box, idx) => (
                    <span
                      key={idx}
                      title={box.label}
                      className={`w-3.5 h-3.5 rounded flex items-center justify-center text-[10px] font-bold ${
                        box.marked
                          ? 'bg-rose-600 text-white'
                          : 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/40'
                      }`}
                    >
                      {box.marked ? '✕' : '♡'}
                    </span>
                  ))}
                </div>
                <span className="text-[10px] font-mono text-slate-300 font-bold truncate ml-1">
                  {status.label.split(' ')[0]}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Active Character Detailed Card */}
      {selectedChar && (
        <div className="bg-slate-900/95 border border-amber-950/40 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden print:bg-white print:text-black print:border-black print:p-4">
          {/* Header Row */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between pb-6 border-b border-slate-800 gap-4 print:border-b-2 print:border-black">
            <div className="space-y-2 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-amber-400 print:text-black">
                <span>{selectedChar.species}</span>
                <span>·</span>
                <span>{selectedChar.characterClass}</span>
                <span>·</span>
                <span className="flex items-center gap-1 text-slate-300 print:text-black">
                  <Footprints className="w-3.5 h-3.5 text-amber-400 print:text-black" />
                  Movimento: {selectedChar.movement || 4} casas
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-amber-100 font-display print:text-black">
                {displayTitle(selectedChar)}
              </h2>

              {/* Personalizable Name Field (Neutral & Free) */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1 no-print">
                <label className="text-xs font-semibold text-slate-400 flex items-center gap-1 shrink-0">
                  <Pencil className="w-3.5 h-3.5 text-amber-400" />
                  Nome escolhido pela criança:
                </label>
                <input
                  type="text"
                  value={selectedChar.customName || ''}
                  onChange={(e) =>
                    onUpdateCharacter({ ...selectedChar, customName: e.target.value })
                  }
                  placeholder="Deixe em branco para linha na impressão A4 ou digite o nome..."
                  className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 w-full sm:max-w-sm"
                />
              </div>
            </div>

            {/* Hero Kids 3 Health Boxes Control (Machucado / Ferido / Nocauteado) */}
            <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 no-print flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Heart className="w-4 h-4 fill-rose-500 text-rose-500" />
                  Caixas de Saúde (v3.1):
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() =>
                      onUpdateCharacter({
                        ...selectedChar,
                        currentHp: Math.min(3, selectedChar.currentHp + 1)
                      })
                    }
                    className="text-[11px] px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold border border-slate-700 cursor-pointer"
                    title="Toque de Cura ou Descanso Curto (remove 1 dano)"
                  >
                    +1 Cura (Toque/Descanso)
                  </button>
                  <button
                    onClick={() => onUpdateCharacter({ ...selectedChar, currentHp: 3 })}
                    className="text-[11px] px-2 py-0.5 rounded bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 font-bold border border-emerald-500/30 cursor-pointer"
                    title="Poção de Cura oficial restaura saúde completa!"
                  >
                    Poção (Saúde Completa)
                  </button>
                </div>
              </div>

              {/* The 3 Official Hero Kids Health Boxes: 1st hit Machucado, 2nd hit Ferido, 3rd hit Nocauteado */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  {
                    hitIndex: 1,
                    hpIfMarked: 2,
                    label: '1. Machucado',
                    desc: 'Sem penalidade',
                    isMarked: selectedChar.currentHp <= 2
                  },
                  {
                    hitIndex: 2,
                    hpIfMarked: 1,
                    label: '2. Ferido',
                    desc: 'Sem penalidade',
                    isMarked: selectedChar.currentHp <= 1
                  },
                  {
                    hitIndex: 3,
                    hpIfMarked: 0,
                    label: '3. Nocauteado',
                    desc: 'KO até ser curado',
                    isMarked: selectedChar.currentHp <= 0
                  }
                ].map((box) => (
                  <button
                    key={box.hitIndex}
                    onClick={() => {
                      const nextHp = box.isMarked ? box.hpIfMarked + 1 : box.hpIfMarked;
                      onUpdateCharacter({ ...selectedChar, currentHp: nextHp });
                    }}
                    className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                      box.isMarked
                        ? box.hitIndex === 3
                          ? 'bg-rose-950/70 border-rose-500 text-rose-200'
                          : 'bg-amber-950/60 border-amber-500 text-amber-200'
                        : 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200 hover:border-emerald-400'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-1 font-bold text-xs">
                      <span>{box.isMarked ? '☒' : '☐'}</span>
                      <span>{box.label}</span>
                    </div>
                    <div className="text-[10px] opacity-80 mt-0.5">{box.desc}</div>
                  </button>
                ))}
              </div>
              <div className="text-[10px] text-slate-400 text-center">
                Regra v3.1: Leva 2 golpes sem penalidade; apenas Caído sofre -1 dado!
              </div>
            </div>
          </div>

          {/* Official 4 Hero Kids Combat Pools */}
          <div className="my-6">
            <div className="flex flex-wrap items-center justify-between mb-3 gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 print:text-black">
                Conjuntos de Dados Oficiais (Método dos 4 Dados · d6):
              </h3>
              <span className="text-[11px] text-amber-400 font-medium no-print">
                Maior dado individual vence · Empate favorece o atacante · 1 dano por acerto
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {/* Melee */}
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 text-center print:border print:border-black print:bg-slate-50">
                <span className="text-xs font-bold text-amber-400 block print:text-black">
                  CORPO A CORPO (Força)
                </span>
                <div className="flex items-center justify-center gap-1.5 my-2">
                  {Array.from({ length: selectedChar.combatPools?.melee || 0 }).map((_, i) => (
                    <span
                      key={i}
                      className="w-8 h-8 rounded-lg bg-amber-500/20 border-2 border-amber-400 text-amber-300 font-black font-mono flex items-center justify-center text-sm print:border-black print:text-black"
                    >
                      d6
                    </span>
                  ))}
                  {(selectedChar.combatPools?.melee || 0) === 0 && (
                    <span className="text-xs text-slate-500 italic">0d6 (Sem treino)</span>
                  )}
                </div>
                <span className="text-[10px] text-slate-400 block print:text-slate-600">
                  Adjacente (+1d6 vs Caído)
                </span>
              </div>

              {/* Ranged */}
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 text-center print:border print:border-black print:bg-slate-50">
                <span className="text-xs font-bold text-emerald-400 block print:text-black">
                  À DISTÂNCIA (Destreza)
                </span>
                <div className="flex items-center justify-center gap-1.5 my-2">
                  {Array.from({ length: selectedChar.combatPools?.ranged || 0 }).map((_, i) => (
                    <span
                      key={i}
                      className="w-8 h-8 rounded-lg bg-emerald-500/20 border-2 border-emerald-400 text-emerald-300 font-black font-mono flex items-center justify-center text-sm print:border-black print:text-black"
                    >
                      d6
                    </span>
                  ))}
                  {(selectedChar.combatPools?.ranged || 0) === 0 && (
                    <span className="text-xs text-slate-500 italic">0d6 (Sem treino)</span>
                  )}
                </div>
                <span className="text-[10px] text-slate-400 block print:text-slate-600">
                  Até 6 casas (-1d6 se adjacente)
                </span>
              </div>

              {/* Magic */}
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 text-center print:border print:border-black print:bg-slate-50">
                <span className="text-xs font-bold text-purple-400 block print:text-black">
                  MAGIA (Inteligência)
                </span>
                <div className="flex items-center justify-center gap-1.5 my-2">
                  {Array.from({ length: selectedChar.combatPools?.magic || 0 }).map((_, i) => (
                    <span
                      key={i}
                      className="w-8 h-8 rounded-lg bg-purple-500/20 border-2 border-purple-400 text-purple-300 font-black font-mono flex items-center justify-center text-sm print:border-black print:text-black"
                    >
                      d6
                    </span>
                  ))}
                  {(selectedChar.combatPools?.magic || 0) === 0 && (
                    <span className="text-xs text-slate-500 italic">0d6 (Sem treino)</span>
                  )}
                </div>
                <span className="text-[10px] text-slate-400 block print:text-slate-600">
                  Até 4 casas em linha de visão
                </span>
              </div>

              {/* Armor */}
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 text-center print:border print:border-black print:bg-slate-50">
                <span className="text-xs font-bold text-blue-400 block print:text-black">
                  ARMADURA (Defesa)
                </span>
                <div className="flex items-center justify-center gap-1.5 my-2">
                  {Array.from({ length: selectedChar.combatPools?.armor || 1 }).map((_, i) => (
                    <span
                      key={i}
                      className="w-8 h-8 rounded-lg bg-blue-500/20 border-2 border-blue-400 text-blue-300 font-black font-mono flex items-center justify-center text-sm print:border-black print:text-black"
                    >
                      d6
                    </span>
                  ))}
                </div>
                <span className="text-[10px] text-slate-400 block print:text-slate-600">
                  Defesa contra todos os ataques
                </span>
              </div>
            </div>
          </div>

          {/* Official Hero Kids Actions & Abilities */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
            {/* Left: Actions, Skills */}
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 print:border print:border-black">
                <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5 mb-1 print:text-black">
                  <Sword className="w-4 h-4" /> Ataque Normal:
                </span>
                <p className="text-xs sm:text-sm text-slate-200 print:text-black">
                  {selectedChar.normalAction}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-950/30 to-slate-950 border border-amber-500/40 print:border print:border-black">
                <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5 mb-1 print:text-black">
                  <Zap className="w-4 h-4 text-amber-400" /> Ação Especial:{' '}
                  {selectedChar.specialAction?.name}
                </span>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed print:text-black">
                  {selectedChar.specialAction?.description}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 print:border print:border-black">
                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 mb-1 print:text-black">
                  <Shield className="w-4 h-4 text-emerald-400" /> Habilidade Bônus (Passiva):{' '}
                  {selectedChar.bonusAbility?.name}
                </span>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed print:text-black">
                  {selectedChar.bonusAbility?.description}
                </p>
              </div>

              {selectedChar.skills && selectedChar.skills.length > 0 && (
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 print:border print:border-black">
                  <span className="text-xs font-bold text-blue-400 flex items-center gap-1.5 mb-2 print:text-black">
                    <BookOpen className="w-4 h-4" /> Habilidades (+1 dado em Testes: 1 base +
                    Característica + 1):
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {selectedChar.skills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="text-xs px-2.5 py-1 rounded-lg bg-blue-950/40 border border-blue-500/30 text-blue-200 print:border-black print:text-black font-semibold"
                      >
                        ★ {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right: Equipment, Appearance, Notes */}
            <div className="space-y-4">
              {selectedChar.spellsOrTricks && selectedChar.spellsOrTricks.length > 0 && (
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 print:border print:border-black">
                  <span className="text-xs font-bold text-purple-400 flex items-center gap-1.5 mb-2 print:text-black">
                    <Wand2 className="w-4 h-4" /> Truques Narrativos:
                  </span>
                  <div className="space-y-1.5">
                    {selectedChar.spellsOrTricks.map((sp, idx) => (
                      <div
                        key={idx}
                        className="text-xs text-slate-300 flex items-start gap-2 print:text-black"
                      >
                        <span className="text-purple-400">✨</span>
                        <span>{sp}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 print:border print:border-black">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5 mb-2 print:text-black">
                  <Sword className="w-4 h-4 text-amber-400" /> Inventário Inicial Hero Kids:
                </span>
                <div className="flex flex-wrap gap-2">
                  {[...(selectedChar.weapons || []), ...(selectedChar.equipment || [])].map(
                    (eq, idx) => {
                      const isPotion =
                        eq.toLowerCase().includes('poção') || eq.toLowerCase().includes('cura');
                      return (
                        <span
                          key={idx}
                          className={`text-xs px-2.5 py-1 rounded-lg border font-semibold print:border-black print:text-black ${
                            isPotion
                              ? 'bg-rose-950/50 border-rose-500/50 text-rose-300'
                              : 'bg-slate-900 border-slate-700/60 text-slate-300'
                          }`}
                        >
                          {isPotion ? '🧪 ' : '🎒 '}
                          {eq}
                        </span>
                      );
                    }
                  )}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 print:border print:border-black text-xs space-y-2">
                <div>
                  <strong className="text-amber-400 block mb-0.5 print:text-black">
                    Aparência & Estilo:
                  </strong>
                  <p className="text-slate-300 leading-relaxed print:text-black">
                    {selectedChar.appearance}
                  </p>
                </div>
                <div className="pt-2 border-t border-slate-800 print:border-black">
                  <strong className="text-amber-400 block mb-0.5 print:text-black">
                    Personalidade & Fraqueza Divertida:
                  </strong>
                  <p className="text-slate-300 leading-relaxed print:text-black">
                    {selectedChar.personality} · {selectedChar.weaknessOrQuirk}
                  </p>
                </div>
              </div>

              {/* Editable Adventure Notes */}
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-2 text-xs no-print">
                <label className="text-emerald-400 font-bold block">
                  Anotações, Descobertas & Itens Adquiridos:
                </label>
                <textarea
                  rows={3}
                  value={selectedChar.notes || ''}
                  onChange={(e) =>
                    onUpdateCharacter({ ...selectedChar, notes: e.target.value })
                  }
                  placeholder="Anote aqui tesouros encontrados, pistas ou acontecimentos da aventura..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
