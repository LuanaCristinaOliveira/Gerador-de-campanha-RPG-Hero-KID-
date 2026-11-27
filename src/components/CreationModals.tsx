import React, { useState, useEffect } from 'react';
import { X, Sparkles, RefreshCw, Users } from 'lucide-react';
import { Campaign, Character, NPC, Creature, AdventureMap } from '../types/rpg';

interface CampaignModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCampaignCreated: (campaign: Campaign) => void;
  defaultPlayersCount?: number;
  selectedCharacters?: Character[];
}

export const NewCampaignModal: React.FC<CampaignModalProps> = ({
  isOpen,
  onClose,
  onCampaignCreated,
  defaultPlayersCount = 4,
  selectedCharacters = []
}) => {
  const [theme, setTheme] = useState('Floresta Encantada e Segredos dos Cristais');
  const [playersCount, setPlayersCount] = useState(defaultPlayersCount);
  const [durationHours, setDurationHours] = useState(2.5);
  const [preferredElements, setPreferredElements] = useState('Exploração com grade, enigmas com rimas, monstros com saídas pacíficas');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setPlayersCount(defaultPlayersCount);
      setErrorMsg(null);
    }
  }, [isOpen, defaultPlayersCount]);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const response = await fetch('/api/generate-campaign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          theme,
          playersCount,
          durationHours,
          preferredElements,
          selectedHeroes: selectedCharacters
        })
      });
      const data = await response.json();
      if (!response.ok || data?.error || !Array.isArray(data?.sessions) || data.sessions.length === 0) {
        setErrorMsg(data?.error || 'Não foi possível gerar a campanha agora. Tente novamente em alguns segundos.');
        return;
      }
      const campaignWithId: Campaign = {
        ...data,
        id: 'camp-' + Math.random().toString(36).substring(2, 9)
      };
      onCampaignCreated(campaignWithId);
      onClose();
    } catch (err) {
      setErrorMsg('Falha de conexão ao gerar a campanha. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-amber-900/50 rounded-3xl max-w-lg w-full p-6 text-slate-100 shadow-2xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-lg text-amber-100 font-display">
              Criar Campanha Hero Kids (3 Sessões)
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="text-slate-300 font-semibold block mb-1">Tema & Cenário de Aventura:</label>
            <input
              type="text"
              value={theme}
              onChange={e => setTheme(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Quantidade de Crianças:</label>
              <select
                value={playersCount}
                onChange={e => setPlayersCount(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
              >
                <option value={1}>1 Jogador (Solo)</option>
                <option value={2}>2 Jogadores</option>
                <option value={3}>3 Jogadores (Ideal)</option>
                <option value={4}>4 Jogadores</option>
              </select>
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Duração por Sessão:</label>
              <select
                value={durationHours}
                onChange={e => setDurationHours(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
              >
                <option value={2}>2 Horas</option>
                <option value={2.5}>2.5 Horas (Recomendado)</option>
                <option value={3}>3 Horas (Com pausa de lanche)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-slate-300 font-semibold block mb-1">Elementos ou Desejos Especiais:</label>
            <textarea
              rows={2}
              value={preferredElements}
              onChange={e => setPreferredElements(e.target.value)}
              placeholder="Ex: Enigmas com rimas, resgate de filhote de grifo, labirinto de raízes..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
            />
          </div>

          <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/30 space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-amber-300 text-[11px]">
              <Users className="w-3.5 h-3.5" />
              <span>Aventura Gerada do Zero para os Heróis Escolhidos:</span>
            </div>
            {selectedCharacters.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {selectedCharacters.map((hero) => (
                  <span key={hero.id} className="px-2 py-0.5 rounded-lg bg-slate-950 border border-amber-500/30 text-[11px] text-slate-200">
                    {hero.customName?.trim() || hero.characterClass}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-slate-400">
                Selecione os heróis participantes na aba Heróis ou no Kit do Mestre para que cada um tenha desafios sob medida.
              </p>
            )}
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/60 text-xs text-rose-200">
            {errorMsg}
          </div>
        )}

        <button
          onClick={handleGenerate}
          disabled={isLoading}
          className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-amber-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Construindo Campanha Hero Kids com IA...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Gerar Campanha Hero Kids Completa</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

interface CharacterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCharacterCreated: (character: Character) => void;
}

export const NewCharacterModal: React.FC<CharacterModalProps> = ({ isOpen, onClose, onCharacterCreated }) => {
  const [species, setSpecies] = useState('Humano(a)');
  const [role, setRole] = useState('Guerreiro(a) — Espada');
  const [childAge, setChildAge] = useState(10);
  const [personalityTrait, setPersonalityTrait] = useState('Corajoso(a) e leal aos amigos');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const response = await fetch('/api/generate-character', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ species, role, childAge, personalityTrait })
      });
      const data = await response.json();
      if (!response.ok || data?.error || !data?.characterClass) {
        setErrorMsg(data?.error || 'Erro ao gerar herói Hero Kids. Tente novamente.');
        return;
      }
      const characterWithId: Character = {
        ...data,
        id: 'char-' + Math.random().toString(36).substring(2, 9)
      };
      onCharacterCreated(characterWithId);
      onClose();
    } catch (err) {
      setErrorMsg('Erro de conexão ao gerar herói Hero Kids. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-amber-900/50 rounded-3xl max-w-lg w-full p-6 text-slate-100 shadow-2xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-lg text-amber-100 font-display">
              Gerar Nova Ficha Pré-Definida (Regra dos 4 Dados)
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          <div className="p-2.5 rounded-xl bg-amber-950/30 border border-amber-500/30 text-amber-200 text-[11px]">
            Segue o <strong>Método de Quatro Dados (p. 26)</strong> com identidade neutra: o nome fica livre para a criança escolher e personalizar!
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Espécie / Povo:</label>
              <select
                value={species}
                onChange={e => setSpecies(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
              >
                <option value="Humano(a)">Humano(a)</option>
                <option value="Elfo(a) da Floresta">Elfo(a) da Floresta</option>
                <option value="Povo-Fada">Povo-Fada</option>
                <option value="Anão(ã) das Rochas">Anão(ã) das Rochas</option>
                <option value="Pequenino(a)">Pequenino(a)</option>
              </select>
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Classe Oficial Hero Kids:</label>
              <select
                value={role}
                onChange={e => setRole(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
              >
                <option value="Guerreiro(a) — Espada">Guerreiro(a) — Espada (Corpo a Corpo 2d6, Armadura 2d6)</option>
                <option value="Guerreiro(a) — Machado">Guerreiro(a) — Machado (Corpo a Corpo 2d6, Armadura 2d6)</option>
                <option value="Caçador(a) — Arco e Flecha">Caçador(a) — Arco e Flecha (À Distância 2d6, Armadura 1d6)</option>
                <option value="Caçador(a) — Chicote / Laço">Caçador(a) — Chicote / Laço (À Distância 2d6, Armadura 1d6)</option>
                <option value="Bruxo(a) do Fogo">Bruxo(a) do Fogo (Magia 2d6, Armadura 1d6)</option>
                <option value="Bruxo(a) da Água">Bruxo(a) da Água (Magia 2d6, Armadura 1d6)</option>
                <option value="Brutamonte">Brutamonte (Corpo a Corpo 3d6, Armadura 1d6)</option>
                <option value="Ladino(a)">Ladino(a) (À Distância 2d6, Armadura 1d6, Mov 5)</option>
                <option value="Curandeiro(a)">Curandeiro(a) (Magia 2d6, Armadura 1d6)</option>
                <option value="Cavaleiro(a)">Cavaleiro(a) (Corpo a Corpo 1d6, Armadura 3d6)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-slate-300 font-semibold block mb-1">Personalidade ou Estilo Desejado:</label>
            <input
              type="text"
              value={personalityTrait}
              onChange={e => setPersonalityTrait(e.target.value)}
              placeholder="Ex: Curioso(a), adora fazer rimas, amigo(a) dos animais..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
            />
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/60 text-xs text-rose-200">
            {errorMsg}
          </div>
        )}

        <button
          onClick={handleGenerate}
          disabled={isLoading}
          className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-amber-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Gerando Ficha Hero Kids v3.1...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Gerar Ficha Pré-Definida com IA</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

interface NpcModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNpcCreated: (npc: NPC) => void;
}

export const NewNpcModal: React.FC<NpcModalProps> = ({ isOpen, onClose, onNpcCreated }) => {
  const [roleType, setRoleType] = useState('Padeiro Feiticeiro da Vila');
  const [locationContext, setLocationContext] = useState('Padaria da Vila de Eldoria');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const response = await fetch('/api/generate-npc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roleType, locationContext })
      });
      const data = await response.json();
      if (!response.ok || data?.error || !data?.name) {
        setErrorMsg(data?.error || 'Erro ao gerar NPC. Tente novamente.');
        return;
      }
      const npcWithId: NPC = {
        ...data,
        id: 'npc-' + Math.random().toString(36).substring(2, 9)
      };
      onNpcCreated(npcWithId);
      onClose();
    } catch (err) {
      setErrorMsg('Erro de conexão ao gerar NPC. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-amber-900/50 rounded-3xl max-w-lg w-full p-6 text-slate-100 shadow-2xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-lg text-amber-100 font-display">
              Criar Novo NPC Cativante
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="text-slate-300 font-semibold block mb-1">Papel / Ocupação:</label>
            <input
              type="text"
              value={roleType}
              onChange={e => setRoleType(e.target.value)}
              placeholder="Ex: Guarda da ponte, Ancião contador de histórias, Fazendeira de abóboras"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
            />
          </div>

          <div>
            <label className="text-slate-300 font-semibold block mb-1">Local do Encontro:</label>
            <input
              type="text"
              value={locationContext}
              onChange={e => setLocationContext(e.target.value)}
              placeholder="Ex: Na beira do rio, perto de uma fogueira estalando"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
            />
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/60 text-xs text-rose-200">
            {errorMsg}
          </div>
        )}

        <button
          onClick={handleGenerate}
          disabled={isLoading}
          className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-amber-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Gerando Voz e Pistas com IA...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Gerar NPC Hero Kids</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

interface CreatureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreatureCreated: (creature: Creature) => void;
}

export const NewCreatureModal: React.FC<CreatureModalProps> = ({ isOpen, onClose, onCreatureCreated }) => {
  const [creatureType, setCreatureType] = useState('Coruja Protetora dos Cristais');
  const [difficulty, setDifficulty] = useState('Monstro Normal (2 Caixas)');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const response = await fetch('/api/generate-creature', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ creatureType, difficulty })
      });
      const data = await response.json();
      if (!response.ok || data?.error || !data?.name) {
        setErrorMsg(data?.error || 'Erro ao gerar monstro Hero Kids. Tente novamente.');
        return;
      }
      const creatureWithId: Creature = {
        ...data,
        id: 'creature-' + Math.random().toString(36).substring(2, 9)
      };
      onCreatureCreated(creatureWithId);
      onClose();
    } catch (err) {
      setErrorMsg('Erro de conexão ao gerar monstro Hero Kids. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-amber-900/50 rounded-3xl max-w-lg w-full p-6 text-slate-100 shadow-2xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-lg text-amber-100 font-display">
              Criar Novo Monstro Hero Kids v3.1
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="text-slate-300 font-semibold block mb-1">Nome ou Conceito do Monstro:</label>
            <input
              type="text"
              value={creatureType}
              onChange={e => setCreatureType(e.target.value)}
              placeholder="Ex: Morcego das Cavernas, Aranha das Cavernas, Golem de Pedra"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
            />
          </div>

          <div>
            <label className="text-slate-300 font-semibold block mb-1">Categoria Oficial Hero Kids (p. 15):</label>
            <select
              value={difficulty}
              onChange={e => setDifficulty(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
            >
              <option value="Fraco / Lacaio (1 Caixa: Nocauteado)">Fraco / Lacaio (1 Caixa: Nocauteado)</option>
              <option value="Monstro Normal (2 Caixas: Ferido, Nocauteado)">Monstro Normal (2 Caixas: Ferido, Nocauteado)</option>
              <option value="Monstro Forte (3 Caixas: Machucado, Ferido, Nocauteado)">Monstro Forte (3 Caixas: Machucado, Ferido, Nocauteado)</option>
              <option value="Chefão (4 Caixas: Arranhado, Machucado, Ferido, Nocauteado)">Chefão (4 Caixas: Arranhado, Machucado, Ferido, Nocauteado)</option>
            </select>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/60 text-xs text-rose-200">
            {errorMsg}
          </div>
        )}

        <button
          onClick={handleGenerate}
          disabled={isLoading}
          className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-amber-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Formatando para Regras Oficiais Hero Kids...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Gerar Monstro Hero Kids com IA</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

interface MapModalProps {
  isOpen: boolean;
  onClose: () => void;
  onMapCreated: (map: AdventureMap) => void;
  currentCampaignId?: string;
  currentCampaignName?: string;
}

export const NewMapModal: React.FC<MapModalProps> = ({
  isOpen,
  onClose,
  onMapCreated,
  currentCampaignId,
  currentCampaignName
}) => {
  const [mapTitle, setMapTitle] = useState('Caverna dos Cristais e Labirinto de Raízes');
  const [mapType, setMapType] = useState<'tactical_grid' | 'regional'>('tactical_grid');
  const [environment, setEnvironment] = useState('Masmorra subterrânea com cristais brilhantes, ponte sobre rio e baús de tesouro');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const response = await fetch('/api/generate-map', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mapTitle,
          mapType,
          environment,
          campaignId: currentCampaignId,
          campaignName: currentCampaignName
        })
      });
      const data = await response.json();
      if (!response.ok || data?.error || !data?.imageUrl) {
        setErrorMsg(data?.error || 'Erro ao gerar novo mapa. Tente novamente.');
        return;
      }
      const enrichedMap: AdventureMap = {
        ...data,
        campaignId: data.campaignId || currentCampaignId,
        campaignName: data.campaignName || currentCampaignName,
        createdAt: data.createdAt || new Date().toISOString()
      };
      onMapCreated(enrichedMap);
      onClose();
    } catch (err) {
      setErrorMsg('Erro de conexão ao gerar novo mapa. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-amber-900/50 rounded-3xl max-w-lg w-full p-6 text-slate-100 shadow-2xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-lg text-amber-100 font-display">
              Gerar Novo Mapa com IA (Hero Kids)
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="text-slate-300 font-semibold block mb-1">Título ou Nome do Local:</label>
            <input
              type="text"
              value={mapTitle}
              onChange={e => setMapTitle(e.target.value)}
              placeholder="Ex: Masmorra do Rio Subterrâneo, Torre da Bruxa das Balas"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Tipo de Mapa:</label>
              <select
                value={mapType}
                onChange={e => setMapType(e.target.value as typeof mapType)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
              >
                <option value="tactical_grid">Grade Tática (Masmorra / Combate)</option>
                <option value="regional">Regional / Visão Panorâmica</option>
              </select>
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Estilo Hero Kids:</label>
              <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-amber-400 font-bold text-[11px]">
                Grade de 4 Quadrados
              </div>
            </div>
          </div>

          <div>
            <label className="text-slate-300 font-semibold block mb-1">Ambiente & Elementos Visuais:</label>
            <textarea
              rows={4}
              value={environment}
              onChange={e => setEnvironment(e.target.value)}
              placeholder="Descreva regiões, conexões, água, vegetação, construções, objetos e detalhes visuais do mapa..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
            />
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/60 text-xs text-rose-200">
            {errorMsg}
          </div>
        )}

        <button
          onClick={handleGenerate}
          disabled={isLoading}
          className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-amber-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Gerando Imagem do Mapa & Detalhes com IA...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Criar Novo Mapa de Aventura</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

