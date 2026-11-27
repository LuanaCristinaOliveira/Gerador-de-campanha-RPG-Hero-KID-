import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { CampaignView } from './components/CampaignView';
import { MapExplorer } from './components/MapExplorer';
import { CharacterSheets } from './components/CharacterSheets';
import { NpcBestiary } from './components/NpcBestiary';
import { LiveDmMode } from './components/LiveDmMode';
import { RulesGuide } from './components/RulesGuide';
import { ChatAssistant } from './components/ChatAssistant';
import { DiceRoller } from './components/DiceRoller';
import { 
  NewCampaignModal, 
  NewCharacterModal, 
  NewNpcModal, 
  NewCreatureModal,
  NewMapModal 
} from './components/CreationModals';
import { MasterKitPrint } from './components/MasterKitPrint';
import { CampaignHistory } from './components/CampaignHistory';
import { 
  DEFAULT_CAMPAIGN, 
  DEFAULT_CHARACTERS, 
  DEFAULT_NPCS, 
  DEFAULT_CREATURES, 
  DEFAULT_MAP_POIS,
  DEFAULT_CAMPAIGN_HISTORY,
  DEFAULT_PRINTABLE_CARDS,
  DEFAULT_ADVENTURE_MAPS
} from './data/defaultCampaign';
import { 
  Campaign, 
  Character, 
  NPC, 
  Creature, 
  MapPointOfInterest, 
  CampaignHistoryEntry, 
  PrintableCard,
  AdventureMap,
  PendingMapElement
} from './types/rpg';

const RULES_VERSION = 'v3.1_b121_v2';
const DEFAULT_SELECTED_HERO_IDS = [
  'hk-guerreiro-espada',
  'hk-cacador-arco',
  'hk-bruxo-fogo',
  'hk-curandeiro'
];
let storageMigrated = false;

function ensureHeroKidsV31Storage() {
  if (storageMigrated || typeof window === 'undefined') return;
  storageMigrated = true;
  try {
    if (localStorage.getItem('herokids_rules_version') !== RULES_VERSION) {
      localStorage.setItem('mestred6_campaign', JSON.stringify(DEFAULT_CAMPAIGN));
      localStorage.setItem('mestred6_characters', JSON.stringify(DEFAULT_CHARACTERS));
      localStorage.setItem('mestred6_npcs', JSON.stringify(DEFAULT_NPCS));
      localStorage.setItem('mestred6_creatures', JSON.stringify(DEFAULT_CREATURES));
      localStorage.setItem('mestred6_mappois', JSON.stringify(DEFAULT_MAP_POIS));
      localStorage.setItem('mestred6_history', JSON.stringify(DEFAULT_CAMPAIGN_HISTORY));
      localStorage.setItem('mestred6_cards', JSON.stringify(DEFAULT_PRINTABLE_CARDS));
      localStorage.setItem('mestred6_maps', JSON.stringify(DEFAULT_ADVENTURE_MAPS));
      localStorage.setItem('herokids_main_map_id', DEFAULT_ADVENTURE_MAPS[0].id);
      localStorage.setItem('herokids_print_map_ids', JSON.stringify(DEFAULT_ADVENTURE_MAPS.map(m => m.id)));
      localStorage.setItem('herokids_players_count', '4');
      localStorage.setItem('herokids_selected_hero_ids', JSON.stringify(DEFAULT_SELECTED_HERO_IDS));
      localStorage.setItem('herokids_rules_version', RULES_VERSION);
    }
  } catch {
    // Ignore localStorage quota/privacy errors
  }
}

function normalizeMapItem(m: AdventureMap, fallbackCampaignId: string, fallbackCampaignName: string): AdventureMap {
  return {
    ...m,
    campaignId: m.campaignId || fallbackCampaignId,
    campaignName: m.campaignName || fallbackCampaignName
  };
}

export default function App() {
  ensureHeroKidsV31Storage();
  const [activeTab, setActiveTab] = useState<string>('campaign');

  // Campaign & RPG state with LocalStorage caching + shape validation
  const [campaign, setCampaign] = useState<Campaign>(() => {
    try {
      const saved = localStorage.getItem('mestred6_campaign');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed.name === 'string' && Array.isArray(parsed.sessions) && parsed.sessions.length > 0) {
          return parsed;
        }
      }
      return DEFAULT_CAMPAIGN;
    } catch {
      return DEFAULT_CAMPAIGN;
    }
  });

  const [characters, setCharacters] = useState<Character[]>(() => {
    try {
      const saved = localStorage.getItem('mestred6_characters');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return DEFAULT_CHARACTERS;
    } catch {
      return DEFAULT_CHARACTERS;
    }
  });

  const [playersCount, setPlayersCountState] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('herokids_players_count');
      const parsed = saved ? Number(saved) : 4;
      return parsed >= 1 && parsed <= 10 ? parsed : 4;
    } catch {
      return 4;
    }
  });

  const [selectedHeroIds, setSelectedHeroIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('herokids_selected_hero_ids');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
      return DEFAULT_SELECTED_HERO_IDS;
    } catch {
      return DEFAULT_SELECTED_HERO_IDS;
    }
  });

  const [npcs, setNpcs] = useState<NPC[]>(() => {
    try {
      const saved = localStorage.getItem('mestred6_npcs');
      return saved ? JSON.parse(saved) : DEFAULT_NPCS;
    } catch {
      return DEFAULT_NPCS;
    }
  });

  const [creatures, setCreatures] = useState<Creature[]>(() => {
    try {
      const saved = localStorage.getItem('mestred6_creatures');
      return saved ? JSON.parse(saved) : DEFAULT_CREATURES;
    } catch {
      return DEFAULT_CREATURES;
    }
  });

  const [mapPois, setMapPois] = useState<MapPointOfInterest[]>(() => {
    try {
      const saved = localStorage.getItem('mestred6_mappois');
      return saved ? JSON.parse(saved) : DEFAULT_MAP_POIS;
    } catch {
      return DEFAULT_MAP_POIS;
    }
  });

  const [historyEntries, setHistoryEntries] = useState<CampaignHistoryEntry[]>(() => {
    try {
      const saved = localStorage.getItem('mestred6_history');
      return saved ? JSON.parse(saved) : DEFAULT_CAMPAIGN_HISTORY;
    } catch {
      return DEFAULT_CAMPAIGN_HISTORY;
    }
  });

  const [cards, setCards] = useState<PrintableCard[]>(() => {
    try {
      const saved = localStorage.getItem('mestred6_cards');
      return saved ? JSON.parse(saved) : DEFAULT_PRINTABLE_CARDS;
    } catch {
      return DEFAULT_PRINTABLE_CARDS;
    }
  });

  const [maps, setMaps] = useState<AdventureMap[]>(() => {
    try {
      const saved = localStorage.getItem('mestred6_maps');
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.map((m) =>
            normalizeMapItem(
              m,
              m?.id?.startsWith('map-eldoria') ? DEFAULT_CAMPAIGN.id : campaign.id,
              m?.id?.startsWith('map-eldoria') ? DEFAULT_CAMPAIGN.name : campaign.name
            )
          );
        }
      }
      return DEFAULT_ADVENTURE_MAPS;
    } catch {
      return DEFAULT_ADVENTURE_MAPS;
    }
  });

  const [mainMapId, setMainMapId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('herokids_main_map_id');
      if (saved && maps.some(m => m.id === saved)) return saved;
      const campaignMatch = maps.find(m => m.campaignId === campaign.id);
      return campaignMatch?.id || maps[0]?.id || '';
    } catch {
      return maps[0]?.id || '';
    }
  });

  const [selectedPrintMapIds, setSelectedPrintMapIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('herokids_print_map_ids');
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter((id: string) => maps.some(m => m.id === id));
        }
      }
      return maps.map(m => m.id);
    } catch {
      return maps.map(m => m.id);
    }
  });

  // Modals state
  const [isDiceModalOpen, setIsDiceModalOpen] = useState(false);
  const [isCampaignModalOpen, setIsCampaignModalOpen] = useState(false);
  const [isCharacterModalOpen, setIsCharacterModalOpen] = useState(false);
  const [isNpcModalOpen, setIsNpcModalOpen] = useState(false);
  const [isCreatureModalOpen, setIsCreatureModalOpen] = useState(false);
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('mestred6_campaign', JSON.stringify(campaign));
  }, [campaign]);

  useEffect(() => {
    localStorage.setItem('mestred6_characters', JSON.stringify(characters));
  }, [characters]);

  useEffect(() => {
    localStorage.setItem('herokids_players_count', String(playersCount));
  }, [playersCount]);

  useEffect(() => {
    localStorage.setItem('herokids_selected_hero_ids', JSON.stringify(selectedHeroIds));
  }, [selectedHeroIds]);

  useEffect(() => {
    localStorage.setItem('mestred6_npcs', JSON.stringify(npcs));
  }, [npcs]);

  useEffect(() => {
    localStorage.setItem('mestred6_creatures', JSON.stringify(creatures));
  }, [creatures]);

  useEffect(() => {
    localStorage.setItem('mestred6_mappois', JSON.stringify(mapPois));
  }, [mapPois]);

  useEffect(() => {
    localStorage.setItem('mestred6_history', JSON.stringify(historyEntries));
  }, [historyEntries]);

  useEffect(() => {
    localStorage.setItem('mestred6_cards', JSON.stringify(cards));
  }, [cards]);

  useEffect(() => {
    localStorage.setItem('mestred6_maps', JSON.stringify(maps));
  }, [maps]);

  useEffect(() => {
    localStorage.setItem('herokids_main_map_id', mainMapId);
  }, [mainMapId]);

  useEffect(() => {
    localStorage.setItem('herokids_print_map_ids', JSON.stringify(selectedPrintMapIds));
  }, [selectedPrintMapIds]);

  // Keep mainMapId valid if maps change
  useEffect(() => {
    if (maps.length === 0) {
      if (mainMapId !== '') setMainMapId('');
      return;
    }
    if (!maps.some(m => m.id === mainMapId)) {
      const campaignMap = maps.find(m => m.campaignId === campaign.id);
      setMainMapId(campaignMap?.id || maps[0].id);
    }
  }, [maps, mainMapId, campaign.id]);

  // Handlers
  const setPlayersCount = (nextCount: number) => {
    const clamped = Math.max(1, Math.min(Math.max(4, characters.length), nextCount));
    setPlayersCountState(clamped);
    setSelectedHeroIds((prev) => (prev.length > clamped ? prev.slice(0, clamped) : prev));
  };

  const handleToggleHeroSelection = (heroId: string) => {
    setSelectedHeroIds((prev) => {
      if (prev.includes(heroId)) {
        return prev.filter((id) => id !== heroId);
      }
      if (prev.length >= playersCount) {
        return prev;
      }
      return [...prev, heroId];
    });
  };

  const handleUpdateCharacter = (updated: Character) => {
    setCharacters(prev => prev.map(c => c.id === updated.id ? updated : c));
  };

  const handleAddCharacter = (newChar: Character) => {
    setCharacters(prev => [newChar, ...prev]);
    setSelectedHeroIds(prev => (prev.length < playersCount ? [newChar.id, ...prev] : prev));
  };

  const handleAddNpc = (newNpc: NPC) => {
    setNpcs(prev => [newNpc, ...prev]);
  };

  const handleUpdateNpc = (updated: NPC) => {
    setNpcs(prev => prev.map(n => n.id === updated.id ? updated : n));
  };

  const handleAddCreature = (newCreature: Creature) => {
    setCreatures(prev => [newCreature, ...prev]);
  };

  const handleUpdateCreature = (updated: Creature) => {
    setCreatures(prev => prev.map(cr => cr.id === updated.id ? updated : cr));
  };

  const handleAddMapPoi = (newPoi: MapPointOfInterest) => {
    setMapPois(prev => [...prev, newPoi]);
  };

  const handleAddMap = (newMap: AdventureMap) => {
    const enriched: AdventureMap = {
      ...newMap,
      campaignId: newMap.campaignId || campaign.id,
      campaignName: newMap.campaignName || campaign.name,
      createdAt: newMap.createdAt || new Date().toISOString()
    };

    let createdId = enriched.id;
    setMaps(prev => {
      const normalizedTitle = enriched.title.trim().toLowerCase();
      const duplicate = prev.find(
        m =>
          m.id === enriched.id ||
          (m.campaignId === enriched.campaignId &&
            m.type === enriched.type &&
            m.title.trim().toLowerCase() === normalizedTitle)
      );
      if (duplicate) {
        createdId = duplicate.id;
        return prev;
      }
      return [...prev, enriched];
    });

    setMainMapId(createdId);
    setSelectedPrintMapIds(prev => (prev.includes(createdId) ? prev : [...prev, createdId]));
  };

  const handleSetMainMap = (mapId: string) => {
    if (maps.some(m => m.id === mapId)) {
      setMainMapId(mapId);
    }
  };

  const handleRenameMap = (mapId: string, newTitle: string) => {
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    setMaps(prev => prev.map(m => (m.id === mapId ? { ...m, title: trimmed } : m)));
  };

  const handleDeleteMap = (mapId: string) => {
    setMaps(prev => {
      const remaining = prev.filter(m => m.id !== mapId);
      if (mainMapId === mapId) {
        const nextForCampaign = remaining.find(m => m.campaignId === campaign.id);
        setMainMapId(nextForCampaign?.id || remaining[0]?.id || '');
      }
      return remaining;
    });
    setSelectedPrintMapIds(prev => prev.filter(id => id !== mapId));
  };

  const handleTogglePrintMap = (mapId: string) => {
    setSelectedPrintMapIds(prev =>
      prev.includes(mapId) ? prev.filter(id => id !== mapId) : [...prev, mapId]
    );
  };

  const handleSelectCampaignPrintMaps = (campaignKey: string) => {
    const targetIds = maps
      .filter(m => (m.campaignId || m.campaignName || 'default') === campaignKey)
      .map(m => m.id);
    if (targetIds.length === 0) return;
    setSelectedPrintMapIds(prev => Array.from(new Set([...prev, ...targetIds])));
  };

  const handleClearPrintMaps = () => {
    setSelectedPrintMapIds([]);
  };

  const handleValidatePendingElement = async (
    mapId: string,
    pendingElement: PendingMapElement,
    customDescription?: string
  ): Promise<{ ok: boolean; message: string }> => {
    const finalDescription = (customDescription ?? pendingElement.proposedDescription).trim();
    const response = await fetch('/api/map-elements/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        elementName: pendingElement.name,
        proposedDescription: finalDescription || pendingElement.name,
        category: pendingElement.category || 'special'
      })
    });
    const data = await response.json();
    if (!response.ok || !data?.ok) {
      return {
        ok: false,
        message: data?.error || 'Não foi possível validar e salvar o elemento na biblioteca.'
      };
    }

    setMaps(prev =>
      prev.map(m => {
        if (m.id !== mapId || !m.pendingElements) return m;
        return {
          ...m,
          pendingElements: m.pendingElements.map(p =>
            p.id === pendingElement.id
              ? { ...p, proposedDescription: finalDescription || p.proposedDescription, status: 'validated' }
              : p
          )
        };
      })
    );

    return {
      ok: true,
      message: `"${pendingElement.name}" salvo na biblioteca reutilizável (${data.catalogCount || 1} elemento(s) customizado(s)).`
    };
  };

  const associateOrCreateCampaignMaps = (newCamp: Campaign) => {
    const nowIso = new Date().toISOString();
    const firstSession = newCamp.sessions?.[0];
    const firstLocation = firstSession?.locations?.[0] || newCamp.name;
    const secondLocation = newCamp.sessions?.[1]?.locations?.[0] || 'Região da Aventura';

    const rawSuggested = Array.isArray(newCamp.suggestedMaps) && newCamp.suggestedMaps.length > 0
      ? newCamp.suggestedMaps
      : [
          {
            title: `Grade Tática: ${firstLocation}`,
            subtitle: `Mapa Tático de ${newCamp.name} (Movimento: 4 Casas; Ladino: 5)`,
            type: 'tactical_grid' as const,
            description: firstSession?.narrativeGoal || newCamp.synopsis,
            gridLegend: [
              { location: '1. Entrada dos Heróis', description: 'Ponto inicial protegido para o grupo', d6Rule: 'Movimento: 4 casas' },
              { location: '2. Obstáculo & Cobertura', description: 'Elementos táticos da cena', d6Rule: 'Teste vs Normal 5' },
              { location: '3. Área de Encontro', description: 'Posição inicial dos desafios da aventura', d6Rule: 'Ataque vs Armadura' },
              { location: '4. Objetivo / Tesouro', description: 'Alvo principal ou recompensa', d6Rule: 'Poção de Cura' }
            ]
          },
          {
            title: `Mapa Regional: ${secondLocation}`,
            subtitle: `Exploração de ${newCamp.name}`,
            type: 'regional' as const,
            description: newCamp.worldContext || newCamp.synopsis,
            gridLegend: [
              { location: '1. Ponto de Partida', description: 'Refúgio seguro inicial', d6Rule: 'Descanso Curto' },
              { location: '2. Caminho de Exploração', description: 'Pistas e descobertas', d6Rule: 'Percepção vs Fácil 4' },
              { location: '3. Desafio Intermediário', description: 'Encontro da segunda etapa', d6Rule: 'Teste de Habilidade' },
              { location: '4. Destino Final', description: `Onde aguarda ${newCamp.villain?.name || 'o clímax'}`, d6Rule: 'Encontro Final' }
            ]
          }
        ];

    const newMapsToAdd: AdventureMap[] = rawSuggested.map((item, idx) => {
      const mapType = item.type === 'regional' ? 'regional' : 'tactical_grid';
      return {
        id: `map-${newCamp.id}-${mapType}-${idx + 1}`,
        title: item.title || `${newCamp.name} — Mapa ${idx + 1}`,
        subtitle: item.subtitle || (mapType === 'tactical_grid' ? 'Mapa Tático Hero Kids (4 Casas)' : 'Mapa Regional da Aventura'),
        type: mapType,
        imageUrl:
          mapType === 'tactical_grid'
            ? '/images/map_crystal_cave_1794418200112.jpg'
            : '/images/map_enchanted_valley_1794265429992.jpg',
        description: item.description || newCamp.synopsis,
        gridLegend: item.gridLegend,
        campaignId: newCamp.id,
        campaignName: newCamp.name,
        createdAt: nowIso
      };
    });

    let primaryNewMapId = '';
    const addedIds: string[] = [];

    setMaps(prev => {
      const existingForCamp = prev.filter(m => m.campaignId === newCamp.id);
      if (existingForCamp.length > 0) {
        const primaryExisting = existingForCamp.find(m => m.type === 'tactical_grid') || existingForCamp[0];
        primaryNewMapId = primaryExisting.id;
        return prev;
      }

      const nextList = [...prev];
      for (const candidate of newMapsToAdd) {
        const normTitle = candidate.title.trim().toLowerCase();
        const alreadyExists = nextList.find(
          m =>
            m.id === candidate.id ||
            (m.campaignName === candidate.campaignName &&
              m.type === candidate.type &&
              m.title.trim().toLowerCase() === normTitle)
        );
        if (alreadyExists) {
          addedIds.push(alreadyExists.id);
        } else {
          nextList.push(candidate);
          addedIds.push(candidate.id);
        }
      }

      const preferredPrimary =
        newMapsToAdd.find(m => m.type === 'tactical_grid') || newMapsToAdd[0];
      primaryNewMapId = preferredPrimary?.id || addedIds[0] || '';
      return nextList;
    });

    const preferredPrimary = newMapsToAdd.find(m => m.type === 'tactical_grid') || newMapsToAdd[0];
    const targetPrimaryId = primaryNewMapId || preferredPrimary?.id || '';
    if (targetPrimaryId) {
      setMainMapId(targetPrimaryId);
    }
    const idsToSelect = addedIds.length > 0 ? addedIds : newMapsToAdd.map(m => m.id);
    if (idsToSelect.length > 0) {
      setSelectedPrintMapIds(prev => Array.from(new Set([...prev, ...idsToSelect])));
    }
  };

  const handleAddHistoryEntry = (newEntry: CampaignHistoryEntry) => {
    setHistoryEntries(prev => [newEntry, ...prev]);
  };

  const selectedCharacters = characters.filter(c => selectedHeroIds.includes(c.id));

  return (
    <div className="min-h-screen bg-[#0a0d14] text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-amber-950">
      
      {/* Top Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        openDiceModal={() => setIsDiceModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 px-4 lg:px-8 py-6 max-w-7xl w-full mx-auto">
        {activeTab === 'campaign' && (
          <CampaignView
            campaign={campaign}
            onUpdateCampaign={setCampaign}
            onRequestNewCampaignAi={() => setIsCampaignModalOpen(true)}
            onOpenLiveDm={() => setActiveTab('live-dm')}
            onOpenKit={() => setActiveTab('kit')}
            playersCount={playersCount}
            selectedCharacters={selectedCharacters}
          />
        )}

        {activeTab === 'map' && (
          <MapExplorer
            pois={mapPois}
            onAddPoi={handleAddMapPoi}
            maps={maps}
            mainMapId={mainMapId}
            currentCampaignId={campaign.id}
            currentCampaignName={campaign.name}
            selectedPrintMapIds={selectedPrintMapIds}
            onSetMainMap={handleSetMainMap}
            onRenameMap={handleRenameMap}
            onDeleteMap={handleDeleteMap}
            onTogglePrintMap={handleTogglePrintMap}
            onSelectCampaignPrintMaps={handleSelectCampaignPrintMaps}
            onClearPrintMaps={handleClearPrintMaps}
            onValidatePendingElement={handleValidatePendingElement}
            onOpenGenerateMapModal={() => setIsMapModalOpen(true)}
            onOpenMasterKit={() => setActiveTab('kit')}
          />
        )}

        {activeTab === 'characters' && (
          <CharacterSheets
            characters={characters}
            onUpdateCharacter={handleUpdateCharacter}
            onAddCharacter={handleAddCharacter}
            onRequestNewAiCharacter={() => setIsCharacterModalOpen(true)}
            playersCount={playersCount}
            selectedHeroIds={selectedHeroIds}
            onToggleHeroSelection={handleToggleHeroSelection}
          />
        )}

        {activeTab === 'npcs' && (
          <NpcBestiary
            npcs={npcs}
            creatures={creatures}
            onRequestNewAiNpc={() => setIsNpcModalOpen(true)}
            onRequestNewAiCreature={() => setIsCreatureModalOpen(true)}
            onUpdateNpc={handleUpdateNpc}
            onUpdateCreature={handleUpdateCreature}
          />
        )}

        {activeTab === 'kit' && (
          <MasterKitPrint
            campaign={campaign}
            characters={characters}
            npcs={npcs}
            creatures={creatures}
            cards={cards}
            maps={maps}
            mainMapId={mainMapId}
            selectedPrintMapIds={selectedPrintMapIds}
            onTogglePrintMap={handleTogglePrintMap}
            onSelectCampaignPrintMaps={handleSelectCampaignPrintMaps}
            onClearPrintMaps={handleClearPrintMaps}
            playersCount={playersCount}
            setPlayersCount={setPlayersCount}
            selectedHeroIds={selectedHeroIds}
            onToggleHeroSelection={handleToggleHeroSelection}
            onUpdateNpc={handleUpdateNpc}
            onUpdateCreature={handleUpdateCreature}
            onOpenGenerateMapModal={() => setIsMapModalOpen(true)}
          />
        )}

        {activeTab === 'history' && (
          <CampaignHistory
            historyEntries={historyEntries}
            characters={characters}
            onAddEntry={handleAddHistoryEntry}
            onUpdateCharacter={handleUpdateCharacter}
            onPrepareNextSessionAi={(historyText) => {
              setActiveTab('chat');
            }}
          />
        )}

        {activeTab === 'rules' && (
          <RulesGuide />
        )}

        {activeTab === 'chat' && (
          <ChatAssistant
            currentCampaign={campaign}
            onNavigateToTab={setActiveTab}
          />
        )}

        {activeTab === 'live-dm' && (
          <LiveDmMode
            characters={characters}
            creatures={creatures}
            onUpdateCharacter={handleUpdateCharacter}
            selectedHeroIds={selectedHeroIds}
          />
        )}
      </main>

      {/* Floating Dice Modal */}
      {isDiceModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <DiceRoller isModal onClose={() => setIsDiceModalOpen(false)} />
        </div>
      )}

      {/* AI Creation Modals */}
      <NewCampaignModal
        isOpen={isCampaignModalOpen}
        onClose={() => setIsCampaignModalOpen(false)}
        defaultPlayersCount={playersCount}
        selectedCharacters={selectedCharacters}
        onCampaignCreated={(newCamp) => {
          setCampaign(newCamp);
          associateOrCreateCampaignMaps(newCamp);
          setActiveTab('campaign');
        }}
      />

      <NewCharacterModal
        isOpen={isCharacterModalOpen}
        onClose={() => setIsCharacterModalOpen(false)}
        onCharacterCreated={(newChar) => {
          handleAddCharacter(newChar);
          setActiveTab('characters');
        }}
      />

      <NewNpcModal
        isOpen={isNpcModalOpen}
        onClose={() => setIsNpcModalOpen(false)}
        onNpcCreated={(newNpc) => {
          handleAddNpc(newNpc);
          setActiveTab('npcs');
        }}
      />

      <NewCreatureModal
        isOpen={isCreatureModalOpen}
        onClose={() => setIsCreatureModalOpen(false)}
        onCreatureCreated={(newCreature) => {
          handleAddCreature(newCreature);
          setActiveTab('npcs');
        }}
      />

      <NewMapModal
        isOpen={isMapModalOpen}
        onClose={() => setIsMapModalOpen(false)}
        currentCampaignId={campaign.id}
        currentCampaignName={campaign.name}
        onMapCreated={(newMap) => {
          handleAddMap(newMap);
          setActiveTab('map');
        }}
      />

      {/* Quiet Footer */}
      <footer className="border-t border-slate-900 py-6 px-4 text-center text-xs text-slate-500 no-print">
        <p>Hero Kids v3.1 (Build 121) · Assistente Pessoal do Mestre · Preparação Digital &amp; Execução Presencial</p>
      </footer>
    </div>
  );
}
