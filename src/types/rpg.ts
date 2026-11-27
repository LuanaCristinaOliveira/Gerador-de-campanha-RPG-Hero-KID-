export interface CharacterEvolution {
  date: string;
  sessionNumber: number;
  unlockedAbility?: string;
  bonusAttribute?: 'melee' | 'ranged' | 'magic' | 'armor';
  hpIncrease?: number;
  notes: string;
}

export interface HeroCombatPools {
  melee: number;   // Corpo a Corpo / Força (0d6 a 3d6)
  ranged: number;  // À Distância / Destreza (0d6 a 3d6)
  magic: number;   // Magia / Inteligência (0d6 a 3d6)
  armor: number;   // Armadura / Defesa (1d6 a 3d6)
}

export interface Character {
  id: string;
  name: string;        // Título do arquétipo / classe ou nome definido
  customName?: string; // Nome personalizado escolhido pela criança (opcional; vazio = linha em branco para imprimir)
  species: string;
  characterClass: string;
  appearance: string;
  personality: string;
  backstory: string;
  combatPools: HeroCombatPools;
  movement: number;    // Padrão Hero Kids: 4 casas (5 casas para Ladino/Ágil)
  maxHp: number;       // Padrão Hero Kids: 3 caixas (Machucado, Ferido, Nocauteado)
  currentHp: number;   // 3 = 0 danos (Saudável), 2 = Machucado, 1 = Ferido, 0 = Nocauteado
  normalAction: string;
  specialAction: {
    name: string;
    description: string;
  };
  bonusAbility: {
    name: string;
    description: string;
  };
  spellsOrTricks: string[];
  skills: string[];    // Habilidades Oficiais Hero Kids (ex: Atletismo, Furtividade, Percepção, etc.)
  equipment: string[];
  weapons: string[];
  weaknessOrQuirk: string;
  personalGoal: string;
  notes?: string;      // Anotações livres, descobertas e itens adquiridos
  evolutionHistory?: CharacterEvolution[];
}

export interface NPC {
  id: string;
  name: string;
  role: string;
  appearance: string;
  personality: string;
  speechStyle: string;
  backstory: string;
  goal: string;
  relationToPlayers: string;
  cluesAndInfo: string[];
  hiddenSecret: string;
  possibleInteractions: string[];
  relevantForMap?: boolean; // true apenas quando o NPC precisa se movimentar no mapa tático
}

export interface Creature {
  id: string;
  name: string;
  monsterType: 'Lacaio' | 'Monstro Normal' | 'Monstro Forte' | 'Chefão' | 'Monstro Comum' | 'Chefe';
  appearance: string;
  story: string;
  behavior: string;
  difficulty:
    | 'Fácil (Fraco / Lacaio 1 Caixa)'
    | 'Média (Normal 2 Caixas)'
    | 'Forte (3 Caixas)'
    | 'Desafiadora (Chefão 4 Caixas)'
    | 'Fácil (Lacaio 1 PV)'
    | 'Média (Monstro 2 PV)'
    | 'Desafiadora (Chefe 3-4 PV)';
  hp: number; // 1 = Fraco/Lacaio, 2 = Normal, 3 = Forte, 4 = Chefão
  currentHp?: number;
  movement: number; // 4 casas padrão (ou 5-6 para criaturas ágeis/voadoras)
  combatPools: HeroCombatPools;
  normalAttack: string;
  specialAction?: string;
  bonusAbility?: string;
  weakness: string;
  peacefulSolutions: string[];
  rewards: string[];
  miniatureCount?: number; // Quantidade sugerida de miniaturas para os encontros
}

export interface HeroKidsEncounterBlock {
  title: string;
  introReadAloud: string;
  mapFeatures: string[];
  skillTests: string[];
  monsterScaling: string;
  tactics: string;
  conclusion: string;
}

export interface SessionPlan {
  sessionNumber: number;
  title: string;
  narrativeGoal: string;
  openingScene: string;
  mainEvents: string[];
  keyNpcs: string[];
  locations: string[];
  d6Challenges: string[]; // Encontros e testes oficiais Hero Kids
  rewards: string[];
  closingHook: string;
  timeBreakdown: string;
  physicalMaterialsNeeded?: string[];
  hasGridCombat?: boolean;
  hasExploration?: boolean;
  encounters?: HeroKidsEncounterBlock[];
}

export interface Campaign {
  id: string;
  name: string;
  theme: string;
  synopsis: string;
  worldContext: string;
  playersGoal: string;
  villain: {
    name: string;
    appearance: string;
    motivation: string;
    redemptionOrDefeat: string;
    heroKidsStats?: HeroCombatPools & { healthBoxes: number };
  };
  sideQuests: string[];
  secrets: string[];
  challenges: string[];
  sessions: SessionPlan[];
  possibleEndings: string[];
  futureHooks: string[];
  suggestedMaps?: Array<{
    title: string;
    subtitle: string;
    type: 'regional' | 'tactical_grid';
    description: string;
    gridLegend?: MapGridLegendItem[];
  }>;
}

export interface MapGridLegendItem {
  location: string;
  description: string;
  d6Rule?: string;
}

export interface PendingMapElement {
  id: string;
  name: string;
  proposedDescription: string;
  category?: string;
  status: 'pending' | 'validated';
}

export interface AdventureMap {
  id: string;
  title: string;
  subtitle: string;
  type: 'regional' | 'tactical_grid';
  imageUrl: string;
  description: string;
  gridLegend?: MapGridLegendItem[];
  campaignId?: string;
  campaignName?: string;
  createdAt?: string;
  pendingElements?: PendingMapElement[];
}

export interface MapPointOfInterest {
  id: string;
  mapId?: string;
  title: string;
  description: string;
  gmSecret?: string;
  d6Test?: string;
  gridCoordinates?: string;
  xPercent: number;
  yPercent: number;
  type: 'village' | 'forest' | 'ruins' | 'danger' | 'water' | 'quest';
}

export interface CampaignHistoryEntry {
  id: string;
  date: string;
  sessionNumber: number;
  sessionTitle: string;
  keyEvents: string;
  playerDecisions: string;
  completedQuests: string[];
  itemsDiscovered: string[];
  characterEvolutionNotes: string;
  npcsMet: string[];
  secretsUncovered: string[];
  pendingTasks: string;
}

export interface PrintableCard {
  id: string;
  type: 'ability' | 'item' | 'npc' | 'clue' | 'creature';
  title: string;
  subtitle: string;
  description: string;
  rulesD6?: string;
  quoteOrHint?: string;
  iconName?: string;
}
