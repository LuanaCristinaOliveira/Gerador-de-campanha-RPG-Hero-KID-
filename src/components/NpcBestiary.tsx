import React, { useState } from 'react';
import { 
  Users, Sparkles, MessageCircle, Heart, 
  Gift, Smile, Footprints, Sword, MapPin
} from 'lucide-react';
import { NPC, Creature } from '../types/rpg';

interface NpcBestiaryProps {
  npcs: NPC[];
  creatures: Creature[];
  onRequestNewAiNpc: () => void;
  onRequestNewAiCreature: () => void;
  onUpdateNpc?: (npc: NPC) => void;
  onUpdateCreature?: (creature: Creature) => void;
}

export const NpcBestiary: React.FC<NpcBestiaryProps> = ({
  npcs,
  creatures,
  onRequestNewAiNpc,
  onRequestNewAiCreature,
  onUpdateNpc,
  onUpdateCreature
}) => {
  const [activeTab, setActiveTab] = useState<'npcs' | 'creatures'>('npcs');
  const [selectedNpcId, setSelectedNpcId] = useState<string>(npcs[0]?.id || '');
  const [selectedCreatureId, setSelectedCreatureId] = useState<string>(creatures[0]?.id || '');

  const selectedNpc = npcs.find(n => n.id === selectedNpcId) || npcs[0];
  const selectedCreature = creatures.find(c => c.id === selectedCreatureId) || creatures[0];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
            <Users className="w-4 h-4" />
            <span>Sistema Hero Kids Oficial · Bestiário e Personagens do Mestre</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-amber-100 font-display">
            NPCs e Monstros da Campanha
          </h1>
        </div>

        {/* Tab switch & Add buttons */}
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-slate-900 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('npcs')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'npcs'
                  ? 'bg-amber-500 text-amber-950 shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              NPCs ({npcs.length})
            </button>
            <button
              onClick={() => setActiveTab('creatures')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'creatures'
                  ? 'bg-amber-500 text-amber-950 shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Monstros Hero Kids ({creatures.length})
            </button>
          </div>

          <button
            onClick={activeTab === 'npcs' ? onRequestNewAiNpc : onRequestNewAiCreature}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-semibold border border-amber-500/30 transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>{activeTab === 'npcs' ? 'Criar NPC com IA' : 'Criar Monstro Hero Kids com IA'}</span>
          </button>
        </div>
      </div>

      {/* NPCs TAB */}
      {activeTab === 'npcs' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* NPC List Sidebar */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Personagens Não-Jogadores:
            </h3>
            <div className="space-y-2">
              {npcs.map(npc => {
                const isSelected = npc.id === selectedNpcId;
                return (
                  <div
                    key={npc.id}
                    onClick={() => setSelectedNpcId(npc.id)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-amber-950/40 border-amber-500 text-amber-200 shadow-lg'
                        : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span className="text-[11px] font-bold text-amber-400 block truncate">
                      {npc.role}
                    </span>
                    <h4 className="font-bold text-sm text-slate-100 truncate mt-0.5">
                      {npc.name}
                    </h4>
                    <p className="text-xs text-slate-400 line-clamp-1 mt-1">
                      {npc.personality}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Detailed NPC View */}
          {selectedNpc && (
            <div className="md:col-span-2 bg-slate-900/95 border border-amber-950/40 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-2">
                <div>
                  <span className="text-xs font-bold text-amber-400">
                    {selectedNpc.role}
                  </span>
                  <h2 className="text-2xl font-bold text-amber-100 font-display mt-0.5">
                    {selectedNpc.name}
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="text-xs text-slate-400 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
                    Relação com os heróis: <strong className="text-slate-200">{selectedNpc.relationToPlayers}</strong>
                  </div>
                  {onUpdateNpc && (
                    <button
                      onClick={() =>
                        onUpdateNpc({ ...selectedNpc, relevantForMap: !selectedNpc.relevantForMap })
                      }
                      className={`text-xs px-3 py-1.5 rounded-lg border font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                        selectedNpc.relevantForMap
                          ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300'
                          : 'bg-slate-950 border-slate-700 text-slate-400 hover:text-white'
                      }`}
                      title="Define se este NPC precisa se movimentar no mapa tático e gera miniatura para impressão"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>
                        {selectedNpc.relevantForMap
                          ? 'Move no Mapa (Gera Miniatura)'
                          : 'Narrativo (Sem Miniatura)'}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {/* GM Speech & Acting Guide */}
              <div className="p-4 rounded-2xl bg-amber-950/20 border border-amber-900/40 text-xs text-amber-200">
                <strong className="block text-amber-300 mb-1 flex items-center gap-1.5">
                  <MessageCircle className="w-4 h-4 text-amber-400" />
                  Dica de Interpretação e Tom de Voz para o Mestre:
                </strong>
                <p className="leading-relaxed text-slate-200 italic">
                  "{selectedNpc.speechStyle}"
                </p>
              </div>

              {/* Appearance & Personality */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                  <strong className="text-amber-400 block mb-1">Aparência Visual:</strong>
                  <p className="text-slate-300 leading-relaxed">{selectedNpc.appearance}</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                  <strong className="text-amber-400 block mb-1">Personalidade:</strong>
                  <p className="text-slate-300 leading-relaxed">{selectedNpc.personality}</p>
                </div>
              </div>

              {/* Goal & Secrets */}
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 text-xs space-y-2">
                <div>
                  <strong className="text-slate-300">Objetivo do NPC:</strong> {selectedNpc.goal}
                </div>
                <div className="pt-2 border-t border-slate-800/80">
                  <strong className="text-rose-400">🤫 Segredo que esconde das crianças:</strong> {selectedNpc.hiddenSecret}
                </div>
              </div>

              {/* Clues and Information */}
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 text-xs">
                <strong className="text-emerald-400 block mb-2 flex items-center gap-1.5">
                  <Gift className="w-4 h-4" /> Pistas & Informações que pode revelar:
                </strong>
                <ul className="space-y-1.5 text-slate-300">
                  {selectedNpc.cluesAndInfo.map((clue, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-emerald-400">✓</span>
                      <span>{clue}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}

      {/* CREATURES TAB (HERO KIDS MONSTER CARDS) */}
      {activeTab === 'creatures' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Creature List */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Monstros Hero Kids:
            </h3>
            <div className="space-y-2">
              {creatures.map(c => {
                const isSelected = c.id === selectedCreatureId;
                const badgeColor = 
                  c.monsterType === 'Chefão' || c.monsterType === 'Chefe'
                    ? 'text-rose-400 border-rose-500/40 bg-rose-950/40' 
                    : c.monsterType === 'Monstro Forte'
                    ? 'text-orange-400 border-orange-500/40 bg-orange-950/40'
                    : c.monsterType === 'Lacaio'
                    ? 'text-emerald-400 border-emerald-500/40 bg-emerald-950/40'
                    : 'text-amber-400 border-amber-500/40 bg-amber-950/40';

                return (
                  <div
                    key={c.id}
                    onClick={() => setSelectedCreatureId(c.id)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-amber-950/40 border-amber-500 text-amber-200 shadow-lg'
                        : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badgeColor}`}>
                        {c.monsterType || 'Monstro'}
                      </span>
                      <span className="text-[11px] font-mono text-rose-400 font-bold flex items-center gap-1">
                        <Heart className="w-3 h-3 fill-rose-500" />
                        {c.hp} Caixa{c.hp > 1 ? 's' : ''}
                      </span>
                    </div>
                    <h4 className="font-bold text-sm text-slate-100 truncate mt-1">
                      {c.name}
                    </h4>
                    <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">
                      {c.normalAttack}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Detailed Creature View */}
          {selectedCreature && (
            <div className="md:col-span-2 bg-slate-900/95 border border-amber-950/40 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
              
              {/* If Golias, show portrait */}
              {selectedCreature.id === 'creature-golias' && (
                <div className="h-44 w-full rounded-2xl overflow-hidden relative border border-slate-800 mb-2">
                  <img
                    src="/src/assets/images/monster_gentle_guardian_1794265431058.jpg"
                    alt={selectedCreature.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-4 text-xs font-bold text-amber-300">
                    Ilustração Oficial: Guardião Gentil de Eldoria
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-2">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                    <span>{selectedCreature.monsterType || 'Monstro'}</span>
                    <span>·</span>
                    <span>{selectedCreature.difficulty}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1 text-slate-300">
                      <Footprints className="w-3.5 h-3.5 text-amber-400" />
                      {selectedCreature.movement || 4} casas
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold text-amber-100 font-display mt-0.5">
                    {selectedCreature.name}
                  </h2>
                </div>

                {/* Health boxes & Miniatures count Hero Kids */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-xs font-mono font-bold">
                    <span className="text-rose-400 flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5 fill-rose-500" />
                      {selectedCreature.hp} Caixa{selectedCreature.hp > 1 ? 's' : ''} de Dano
                    </span>
                  </div>
                  {onUpdateCreature && (
                    <div className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded-xl border border-slate-800 text-xs">
                      <span className="text-slate-400">Miniaturas:</span>
                      <button
                        onClick={() =>
                          onUpdateCreature({
                            ...selectedCreature,
                            miniatureCount: Math.max(0, (selectedCreature.miniatureCount ?? 1) - 1)
                          })
                        }
                        className="w-5 h-5 rounded bg-slate-800 hover:bg-slate-700 text-white font-bold cursor-pointer"
                      >
                        -
                      </button>
                      <span className="font-mono font-bold text-amber-300 px-1">
                        {selectedCreature.miniatureCount ?? (selectedCreature.monsterType === 'Lacaio' ? 4 : 1)}
                      </span>
                      <button
                        onClick={() =>
                          onUpdateCreature({
                            ...selectedCreature,
                            miniatureCount: Math.min(8, (selectedCreature.miniatureCount ?? 1) + 1)
                          })
                        }
                        className="w-5 h-5 rounded bg-slate-800 hover:bg-slate-700 text-white font-bold cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Hero Kids Combat Pools */}
              <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-3">
                  Reserva de Combate Hero Kids (d6):
                </span>
                <div className="grid grid-cols-4 gap-3 text-center">
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] font-bold text-amber-400 block">Corpo a Corpo</span>
                    <span className="text-base font-black font-mono text-amber-200 mt-1 block">
                      {selectedCreature.combatPools?.melee || 0}d6
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] font-bold text-emerald-400 block">À Distância</span>
                    <span className="text-base font-black font-mono text-emerald-200 mt-1 block">
                      {selectedCreature.combatPools?.ranged || 0}d6
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] font-bold text-purple-400 block">Magia</span>
                    <span className="text-base font-black font-mono text-purple-200 mt-1 block">
                      {selectedCreature.combatPools?.magic || 0}d6
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] font-bold text-blue-400 block">Armadura</span>
                    <span className="text-base font-black font-mono text-blue-200 mt-1 block">
                      {selectedCreature.combatPools?.armor || 1}d6
                    </span>
                  </div>
                </div>
              </div>

              {/* Story & Appearance */}
              <div className="space-y-3 text-xs">
                <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                  <strong className="text-amber-400 block mb-1">Aparência:</strong>
                  <p className="text-slate-300 leading-relaxed">{selectedCreature.appearance}</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                  <strong className="text-amber-400 block mb-1">Comportamento em Encontro:</strong>
                  <p className="text-slate-300 leading-relaxed">{selectedCreature.behavior}</p>
                </div>
              </div>

              {/* Attacks and Special Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <strong className="text-amber-400 block flex items-center gap-1.5">
                    <Sword className="w-4 h-4" /> Ataque Normal Hero Kids:
                  </strong>
                  <p className="text-slate-200 font-medium">{selectedCreature.normalAttack}</p>
                  {selectedCreature.specialAction && (
                    <div className="pt-2 border-t border-slate-800/80 text-slate-300">
                      <strong className="text-amber-300">Ação Especial:</strong> {selectedCreature.specialAction}
                    </div>
                  )}
                  {selectedCreature.bonusAbility && (
                    <div className="pt-1 text-slate-300">
                      <strong className="text-emerald-300">Habilidade Bônus:</strong> {selectedCreature.bonusAbility}
                    </div>
                  )}
                </div>

                <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-900/40 space-y-1 text-rose-200">
                  <strong className="block text-rose-300 flex items-center gap-1">
                    <Smile className="w-4 h-4" /> Ponto Fraco Lúdico:
                  </strong>
                  <p className="leading-relaxed">{selectedCreature.weakness}</p>
                </div>
              </div>

              {/* Peaceful Solutions */}
              <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 text-xs">
                <strong className="text-emerald-300 font-bold block mb-2 flex items-center gap-1.5 text-sm">
                  🕊️ Soluções Pacíficas & Criativas (Sem Necessidade de Bater):
                </strong>
                <ul className="space-y-1.5 text-slate-200">
                  {selectedCreature.peacefulSolutions.map((sol, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-emerald-400">★</span>
                      <span>{sol}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Rewards */}
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-300 flex items-center gap-2">
                <Gift className="w-4 h-4 text-amber-400 shrink-0" />
                <span><strong>Recompensas:</strong> {selectedCreature.rewards.join(' · ')}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
