import React, { useState } from 'react';
import { 
  FileText, Plus, Sparkles, Printer, Calendar, CheckCircle2, 
  Gift, Users, HelpCircle, ChevronRight, Bookmark, ArrowUpCircle, Trash2
} from 'lucide-react';
import { CampaignHistoryEntry, Character } from '../types/rpg';

interface CampaignHistoryProps {
  historyEntries: CampaignHistoryEntry[];
  characters: Character[];
  onAddEntry: (entry: CampaignHistoryEntry) => void;
  onUpdateCharacter: (character: Character) => void;
  onPrepareNextSessionAi: (historyText: string) => void;
}

export const CampaignHistory: React.FC<CampaignHistoryProps> = ({
  historyEntries,
  characters,
  onAddEntry,
  onUpdateCharacter,
  onPrepareNextSessionAi
}) => {
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<CampaignHistoryEntry | null>(historyEntries[0] || null);

  // Form states for new physical session log
  const [sessionNum, setSessionNum] = useState<number>(historyEntries.length + 1);
  const [sessionTitle, setSessionTitle] = useState('');
  const [keyEvents, setKeyEvents] = useState('');
  const [playerDecisions, setPlayerDecisions] = useState('');
  const [completedQuests, setCompletedQuests] = useState('');
  const [itemsDiscovered, setItemsDiscovered] = useState('');
  const [evolutionNotes, setEvolutionNotes] = useState('');
  const [npcsMet, setNpcsMet] = useState('');
  const [secretsUncovered, setSecretsUncovered] = useState('');
  const [pendingTasks, setPendingTasks] = useState('');

  const [selectedCharId, setSelectedCharId] = useState<string>(characters[0]?.id || '');
  const [selectedPool, setSelectedPool] = useState<'melee' | 'ranged' | 'magic' | 'armor'>('melee');
  const [newTitleOrPerk, setNewTitleOrPerk] = useState('');
  const [evolutionFeedback, setEvolutionFeedback] = useState<string | null>(null);

  const handleSaveEntry = () => {
    if (!sessionTitle || !keyEvents) {
      alert('Por favor, informe ao menos o título e os acontecimentos da sessão.');
      return;
    }

    const newEntry: CampaignHistoryEntry = {
      id: 'hist-' + Math.random().toString(36).substring(2, 9),
      date: new Date().toLocaleDateString('pt-BR'),
      sessionNumber: sessionNum,
      sessionTitle,
      keyEvents,
      playerDecisions,
      completedQuests: completedQuests.split('\n').filter(Boolean),
      itemsDiscovered: itemsDiscovered.split('\n').filter(Boolean),
      characterEvolutionNotes: evolutionNotes,
      npcsMet: npcsMet.split('\n').filter(Boolean),
      secretsUncovered: secretsUncovered.split('\n').filter(Boolean),
      pendingTasks
    };

    onAddEntry(newEntry);
    setSelectedEntry(newEntry);
    setIsAddingNew(false);

    // Reset fields
    setSessionTitle('');
    setKeyEvents('');
    setPlayerDecisions('');
    setCompletedQuests('');
    setItemsDiscovered('');
    setEvolutionNotes('');
    setNpcsMet('');
    setSecretsUncovered('');
    setPendingTasks('');
  };

  const handleApplyCharacterEvolution = () => {
    const char = characters.find(c => c.id === selectedCharId);
    if (!char) return;

    const currentVal = char.combatPools?.[selectedPool] || 0;
    const nextVal = Math.min(3, currentVal + 1);

    const updatedChar: Character = {
      ...char,
      combatPools: {
        ...char.combatPools,
        [selectedPool]: nextVal
      },
      skills: newTitleOrPerk ? [...(char.skills || []), newTitleOrPerk] : char.skills,
      evolutionHistory: [
        ...(char.evolutionHistory || []),
        {
          date: new Date().toLocaleDateString('pt-BR'),
          sessionNumber: sessionNum,
          bonusAttribute: selectedPool,
          unlockedAbility: newTitleOrPerk || undefined,
          notes: `Evoluiu após a Sessão Presencial ${sessionNum}: +1d6 em ${selectedPool === 'melee' ? 'Corpo a Corpo' : selectedPool === 'ranged' ? 'À Distância' : selectedPool === 'magic' ? 'Magia' : 'Armadura'}`
        }
      ]
    };

    onUpdateCharacter(updatedChar);
    setEvolutionFeedback(`✨ O herói ${char.name} evoluiu! Sua reserva de ${selectedPool === 'melee' ? 'Corpo a Corpo' : selectedPool === 'ranged' ? 'À Distância' : selectedPool === 'magic' ? 'Magia' : 'Armadura'} agora é ${nextVal}d6${newTitleOrPerk ? ` e aprendeu a perícia "${newTitleOrPerk}"` : ''}!`);
    setTimeout(() => setEvolutionFeedback(null), 4000);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-4 no-print">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
            <Bookmark className="w-4 h-4" />
            <span>Memória da Campanha · Registro das Sessões Presenciais Hero Kids</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-amber-100 font-display">
            Histórico & Evolução da Campanha
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Registre o que as crianças fizeram na mesa física para planejar a próxima sessão e evoluir os heróis!
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4 text-amber-400" />
            <span>Exportar Histórico em PDF</span>
          </button>

          <button
            onClick={() => setIsAddingNew(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-amber-950 text-xs font-bold transition-all shadow-md shadow-amber-900/30 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Registrar Nova Sessão</span>
          </button>
        </div>
      </div>

      {/* Evolution Quick Tool (No print) */}
      <div className="no-print bg-slate-900/90 border border-amber-950/40 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
          <ArrowUpCircle className="w-5 h-5 text-amber-400" />
          <h3>Evolução Hero Kids (Subir de Nível por Conquista):</h3>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          No Hero Kids, as crianças evoluem conquistando novos dados em seus grupos de combate (+1d6 em Corpo a Corpo, Distância, Magia ou Armadura) ou aprendendo novas Perícias:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="text-slate-400 block mb-1">Herói Mirim:</label>
            <select
              value={selectedCharId}
              onChange={e => setSelectedCharId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
            >
              {characters.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({c.characterClass})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Evoluir Reserva de Combate:</label>
            <select
              value={selectedPool}
              onChange={e => setSelectedPool(e.target.value as typeof selectedPool)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
            >
              <option value="melee">+1d6 em Corpo a Corpo</option>
              <option value="ranged">+1d6 em À Distância</option>
              <option value="magic">+1d6 em Magia</option>
              <option value="armor">+1d6 em Armadura / Defesa</option>
            </select>
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Nova Perícia Oficial (Opcional):</label>
            <input
              type="text"
              placeholder="Ex: Rastrear, Furtividade, Conversar"
              value={newTitleOrPerk}
              onChange={e => setNewTitleOrPerk(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={handleApplyCharacterEvolution}
              className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-amber-950 font-bold rounded-xl transition-all cursor-pointer"
            >
              Conceder Evolução Hero Kids
            </button>
          </div>
        </div>

        {evolutionFeedback && (
          <div className="p-3 bg-emerald-950/40 border border-emerald-500/40 rounded-xl text-xs text-emerald-300 font-semibold">
            {evolutionFeedback}
          </div>
        )}
      </div>

      {/* Main Grid: Entries List & Detailed View */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Sidebar list of session logs (No print) */}
        <div className="no-print space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Sessões Registradas:
          </h3>
          <div className="space-y-2">
            {historyEntries.map(entry => {
              const isSelected = selectedEntry?.id === entry.id;
              return (
                <div
                  key={entry.id}
                  onClick={() => setSelectedEntry(entry)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-amber-950/40 border-amber-500 text-amber-200 shadow-lg'
                      : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="flex justify-between items-center text-[10px] text-slate-500 mb-1">
                    <span className="font-mono">{entry.date}</span>
                    <span className="font-bold text-amber-400">Sessão {entry.sessionNumber}</span>
                  </div>
                  <h4 className="font-bold text-sm text-slate-100 truncate">
                    {entry.sessionTitle}
                  </h4>
                  <p className="text-xs text-slate-400 line-clamp-2 mt-1">
                    {entry.keyEvents}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Entry Detailed View (Prints as Official Diary) */}
        {selectedEntry && (
          <div className="md:col-span-2 bg-slate-900/95 border border-amber-950/40 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 print:bg-white print:text-black print:border-none print:shadow-none print:p-0 page-break">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 print:border-b-2 print:border-black gap-2">
              <div>
                <span className="text-xs font-bold text-amber-400 print:text-slate-600">
                  Diário Oficial · Sessão {selectedEntry.sessionNumber} ({selectedEntry.date})
                </span>
                <h2 className="text-2xl font-extrabold text-amber-100 print:text-black font-display mt-0.5">
                  {selectedEntry.sessionTitle}
                </h2>
              </div>

              <button
                onClick={() => onPrepareNextSessionAi(
                  `Sessão ${selectedEntry.sessionNumber}: ${selectedEntry.sessionTitle}\nAcontecimentos: ${selectedEntry.keyEvents}\nDecisões das Crianças: ${selectedEntry.playerDecisions}\nPendências: ${selectedEntry.pendingTasks}`
                )}
                className="no-print flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Preparar Próxima Sessão com IA</span>
              </button>
            </div>

            {/* Key Events & Player Decisions */}
            <div className="space-y-4 text-xs leading-relaxed">
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 print:border-slate-300 print:bg-slate-50">
                <strong className="text-amber-400 block mb-1 print:text-black">
                  📖 O Que Aconteceu na Mesa Presencial:
                </strong>
                <p className="text-slate-200 print:text-slate-800">{selectedEntry.keyEvents}</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 print:border-slate-300 print:bg-slate-50">
                <strong className="text-amber-400 block mb-1 print:text-black">
                  💡 Decisões Mais Criativas das Crianças:
                </strong>
                <p className="text-slate-200 print:text-slate-800">{selectedEntry.playerDecisions}</p>
              </div>
            </div>

            {/* Quests Completed & Items */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 print:border-slate-300 print:bg-slate-50 space-y-2">
                <strong className="text-emerald-400 block print:text-black flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Missões & Desafios Concluídos:
                </strong>
                <ul className="space-y-1 text-slate-300 print:text-slate-800">
                  {selectedEntry.completedQuests.map((q, i) => (
                    <li key={i}>✓ {q}</li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 print:border-slate-300 print:bg-slate-50 space-y-2">
                <strong className="text-amber-300 block print:text-black flex items-center gap-1.5">
                  <Gift className="w-4 h-4" /> Itens e Tesouros Encontrados:
                </strong>
                <ul className="space-y-1 text-slate-300 print:text-slate-800">
                  {selectedEntry.itemsDiscovered.map((item, i) => (
                    <li key={i}>★ {item}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* NPCs Met & Secrets Uncovered */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 print:border-slate-300 print:bg-slate-50">
                <strong className="text-slate-300 block mb-1 print:text-black">NPCs Encontrados:</strong>
                <span className="text-slate-400 print:text-slate-700">{selectedEntry.npcsMet.join(', ')}</span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 print:border-slate-300 print:bg-slate-50">
                <strong className="text-rose-400 block mb-1 print:text-black">Mistérios Revelados:</strong>
                <span className="text-slate-400 print:text-slate-700">{selectedEntry.secretsUncovered.join(' · ')}</span>
              </div>
            </div>

            {/* Pending Tasks & Next Session Hooks */}
            <div className="p-4 rounded-2xl bg-amber-950/20 border border-amber-900/40 print:border-amber-300 print:bg-amber-50 text-xs text-amber-200 print:text-amber-950">
              <strong className="block mb-1 font-bold">
                ⏳ Pendências & Gancho para a Próxima Sessão Física:
              </strong>
              <p className="leading-relaxed">{selectedEntry.pendingTasks}</p>
            </div>
          </div>
        )}
      </div>

      {/* New Session Modal (No print) */}
      {isAddingNew && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-900/50 rounded-3xl max-w-2xl w-full p-6 text-slate-100 shadow-2xl max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-lg text-amber-100 font-display">
                  Registrar Nova Sessão Presencial
                </h3>
              </div>
              <button onClick={() => setIsAddingNew(false)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Número da Sessão:</label>
                  <input
                    type="number"
                    value={sessionNum}
                    onChange={e => setSessionNum(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
                  />
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Título da Sessão:</label>
                  <input
                    type="text"
                    placeholder="Ex: O Resgate do Pão Voador"
                    value={sessionTitle}
                    onChange={e => setSessionTitle(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Acontecimentos Principais:</label>
                <textarea
                  rows={3}
                  placeholder="Resuma o que aconteceu na aventura..."
                  value={keyEvents}
                  onChange={e => setKeyEvents(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
                />
              </div>

              <div>
                <label className="text-amber-400 font-semibold block mb-1">Decisões Mais Criativas das Crianças:</label>
                <textarea
                  rows={2}
                  placeholder="O que os pequenos inventaram que surpreendeu o Mestre?"
                  value={playerDecisions}
                  onChange={e => setPlayerDecisions(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-emerald-400 font-semibold block mb-1">Missões Concluídas (1 por linha):</label>
                  <textarea
                    rows={2}
                    value={completedQuests}
                    onChange={e => setCompletedQuests(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
                  />
                </div>

                <div>
                  <label className="text-amber-300 font-semibold block mb-1">Itens Encontrados (1 por linha):</label>
                  <textarea
                    rows={2}
                    value={itemsDiscovered}
                    onChange={e => setItemsDiscovered(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">NPCs Encontrados (1 por linha):</label>
                  <textarea
                    rows={2}
                    value={npcsMet}
                    onChange={e => setNpcsMet(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
                  />
                </div>

                <div>
                  <label className="text-rose-400 font-semibold block mb-1">Mistérios Descobertos (1 por linha):</label>
                  <textarea
                    rows={2}
                    value={secretsUncovered}
                    onChange={e => setSecretsUncovered(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-amber-300 font-semibold block mb-1">Pendências para a Próxima Sessão:</label>
                <input
                  type="text"
                  placeholder="O que ficou para a próxima vez?"
                  value={pendingTasks}
                  onChange={e => setPendingTasks(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <button
                onClick={() => setIsAddingNew(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveEntry}
                className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-amber-950 text-xs font-bold transition-all cursor-pointer"
              >
                Salvar Registro no Diário
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
