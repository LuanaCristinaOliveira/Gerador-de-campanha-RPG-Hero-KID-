import {
  Campaign,
  Character,
  NPC,
  Creature,
  MapPointOfInterest,
  CampaignHistoryEntry,
  PrintableCard,
  AdventureMap
} from '../types/rpg';

export const DEFAULT_CAMPAIGN: Campaign = {
  id: 'dragao-solucante-herokids',
  name: 'O Mistério do Dragão Soluçante',
  theme: 'Fantasia & Aventura Hero Kids v3.1 (Vale Brecken)',
  synopsis:
    'Em Vale Brecken, o jovem Dragão Pipoca engoliu acidentalmente uma flor de pimenta cósmica e seus soluços estão soltando fumaça mágica e faíscas coloridas sobre a vila! Os jovens heróis precisam explorar os mapas em grade, superar lacaios travessos, reunir os ingredientes da Poção de Camomila e acalmar o dragão antes da festa da primavera.',
  worldContext:
    'O Vale Brecken é uma região acolhedora cercada por colinas verdejantes, o Rio Prateado e florestas antigas. Quando os adultos estão ocupados no campo ou na taverna, os heróis mirins protegem o vilarejo.',
  playersGoal:
    'Explorar os mapas em grade tática, coletar a Flor de Mel e a Lágrima de Cristal, e preparar o caldeirão de Poção de Camomila para curar o Dragão Pipoca!',
  villain: {
    name: 'Gribble, o Gnomo Trapalhão & Dragão Pipoca',
    appearance:
      'Gribble usa óculos redondos e chapéu roxo grande. Pipoca é um dragão jovem e gordinho de escamas verdes que espirra bolhas brilhantes.',
    motivation:
      'Gribble queria criar fogos de artifício coloridos para a festa da primavera, mas acidentalmente deixou a pimenta cósmica cair no lanche de Pipoca.',
    redemptionOrDefeat:
      'Pode ser resolvido acalmando o dragão com a Poção de Camomila preparada em grupo ou vencendo suas faíscas vivas em combate não-letal.',
    heroKidsStats: {
      melee: 2,
      ranged: 0,
      magic: 2,
      armor: 2,
      healthBoxes: 4
    }
  },
  sideQuests: [
    'Resgatar os três esquilos que ficaram presos no alto do moinho d\'água (Atletismo).',
    'Ajudar na padaria de Vale Brecken recuperando a cesta de bolinhos que flutuou até a copa de um carvalho.'
  ],
  secrets: [
    'O Dragão Pipoca não ataca quem cantar uma canção calma ou usar a habilidade Persuasão com carinho.',
    'Na Caverna dos Cristais há uma passagem lateral que permite evitar a emboscada na ponte de pedra.'
  ],
  challenges: [
    'Encontro Tático 1: Atravessar o Bosque dos Cogumelos enfrentando 3 Duendes Lacaios (1 caixa: Nocauteado).',
    'Teste de Habilidade (Inteligência + Conhecimento/Percepção): Decifrar a rima dos peixes cantores (Dificuldade Normal 5 ou Fácil 4).'
  ],
  sessions: [
    {
      sessionNumber: 1,
      title: 'Encontro 1: O Alarme Rosa em Vale Brecken',
      narrativeGoal:
        'Proteger a praça da vila, conversar com a Vovó Sálvia e seguir a trilha até a entrada do bosque.',
      openingScene:
        'O sino da torre do vilarejo toca, mas em vez do som de metal, ele solta bolhas gigantes cor-de-rosa! No alto das colinas, nuvens com cheiro de doce mostram faíscas mágicas subindo aos céus.',
      mainEvents: [
        'Apresentação dos heróis ajudando a salvar as bandejas de doces da praça.',
        'Visita à cabana da Vovó Sálvia para receber a receita do chá calmante e conferir as Poções de Cura iniciais.',
        'Primeiro encontro tático na grade da entrada da floresta contra 3 Duendes Travessos (Fracos / Lacaios, 1 caixa).'
      ],
      keyNpcs: ['Vovó Sálvia (Herbalista paciente)', 'Barnabé (Padeiro de Vale Brecken)'],
      locations: [
        'Praça de Vale Brecken (Grade 10x10)',
        'Cabana da Vovó Sálvia',
        'Entrada da Floresta (Grade com cobertura de árvores e rochas)'
      ],
      d6Challenges: [
        'Combate Hero Kids: 3 Duendes Lacaios (Corpo a Corpo 1d6, Armadura 1d6, 1 caixa: Nocauteado).',
        'Teste de Habilidade (Inteligência + Rastreamento): 1 dado base + Magia + 1 dado por Rastreamento vs Dificuldade Normal 5 (ou Fácil 4) para seguir as pegadas roxas.'
      ],
      rewards: [
        '2 Poções de Cura por herói (cada poção restaura saúde completa!)',
        'Frasco da Flor de Mel Dourada'
      ],
      closingHook:
        'Uma risadinha nervosa ecoa entre os galhos: Gribble passa montado numa pipa mágica gritando: "Cuidado com a ponte do rio!"',
      timeBreakdown:
        '0h-30m: Escolha das fichas pré-definidas e explicação das regras Hero Kids; 30m-1h15: Vila e Vovó Sálvia; 1h15-1h30: Pausa para lanche; 1h30-2h45: Encontro tático na grade; 2h45-3h00: Recompensas e gancho.',
      hasGridCombat: true,
      hasExploration: true
    },
    {
      sessionNumber: 2,
      title: 'Encontro 2: A Ponte do Rio e a Caverna dos Cristais',
      narrativeGoal:
        'Atravessar o Rio Prateado, explorar a caverna na grade e lidar com o Golias de Musgo.',
      openingScene:
        'A manhã traz o som de soluços estrondosos vindos da montanha: HIC-BOOM! O Rio Prateado brilha sob o sol e peixinhos dourados saltam na água.',
      mainEvents: [
        'Encontro na ponte de pedra guardada por 2 Duendes Pescadores (1 caixa) e 2 Morcegos das Cavernas (1 caixa).',
        'Entrada na Caverna dos Cristais usando cobertura de estalactites e linha de visão na grade.',
        'Encontro tático com o Golias de Musgo (Forte, 3 caixas: Machucado, Ferido, Nocauteado): combate ou acalmia criativa.'
      ],
      keyNpcs: ['Golias de Musgo (Guardião Forte, 3 caixas)', 'Pip (Mensageiro do rio)'],
      locations: [
        'Ponte de Pedra (Grade com terreno difícil de água)',
        'Salão dos Cristais Luminosos (Grade tática)'
      ],
      d6Challenges: [
        'Combate Tático: Morcegos das Cavernas (Corpo a Corpo 1d6, Armadura 2d6, 1 caixa: Nocauteado, Voador).',
        'Encontro com Golias (Corpo a Corpo 2d6, Armadura 2d6, 3 caixas). Teste de Persuasão/Inteligência vs Normal 5 para acalmá-lo com música.'
      ],
      rewards: [
        'Lágrima de Cristal Cintilante (Segundo ingrediente)',
        'Item Oficial Hero Kids: Machado do Invasor (+1 dado em Corpo a Corpo) ou Poção Extra'
      ],
      closingHook:
        'A caverna inteira ressoa com um último soluço que faz folhas douradas caírem pelo túnel que leva ao topo da colina!',
      timeBreakdown:
        '0h-15m: Recapitulação; 15m-1h15: Travessia da ponte; 1h15-1h30: Pausa do lanche; 1h30-2h45: Caverna dos Cristais e Golias; 2h45-3h00: Encerramento.',
      hasGridCombat: true,
      hasExploration: true
    },
    {
      sessionNumber: 3,
      title: 'Encontro 3: O Ninho das Nuvens e o Abraço do Dragão',
      narrativeGoal:
        'Subir ao topo da colina, ajudar Gribble, superar as Faíscas Mágicas e servir o chá calmante a Pipoca.',
      openingScene:
        'No topo da colina, o ar cheira a maçã assada e camomila. O Dragão Pipoca segura o focinho com as patas tentando segurar outro soluço luminoso.',
      mainEvents: [
        'Resgate de Gribble preso nos galhos de um pinheiro (Teste de Atletismo ou Acrobacia).',
        'Encontro final na grade contra 4 Faíscas Vivas (Lacaios, 1 caixa) e os soluços em área de Pipoca (Chefão, 4 caixas).',
        'Cooperação para entregar a Poção de Camomila na bacia do dragão.',
        'Festa da Primavera em Vale Brecken com todos os moradores.'
      ],
      keyNpcs: ['Dragão Pipoca (Chefão 4 caixas, curado no final)', 'Gribble (Gnomo arrependido — move no mapa)'],
      locations: ['Topo da Colina das Nuvens (Grade 14x12)', 'Praça de Vale Brecken'],
      d6Challenges: [
        'Combate Tático: 4 Faíscas Mágicas (Magia 1d6 alcance 4 casas, Armadura 1d6, 1 caixa: Nocauteado).',
        'Esquivar das bolhas de soluço (Armadura vs 2d6 Mágico até 4 casas) e entregar o chá (Teste Normal 5).'
      ],
      rewards: [
        'Título de Defensores de Vale Brecken',
        'Passeio voando nas costas do Dragão Pipoca sobre o vale'
      ],
      closingHook:
        'Pipoca solta uma baforada morna de ar limpo, abana o rabo contente e tira uma soneca ao sol ao lado dos heróis.',
      timeBreakdown:
        '0h-15m: Aquecimento; 15m-1h15: Subida e resgate de Gribble; 1h15-1h30: Lanche; 1h30-2h30: Encontro final; 2h30-3h00: Celebração.',
      hasGridCombat: true,
      hasExploration: true
    }
  ],
  possibleEndings: [
    'Final Clássico: O dragão se cura, torna-se protetor do vale e Gribble passa a ajudar na padaria e nas festas.',
    'Final Criativo: As crianças ensinam Pipoca a usar suas faíscas para acender as lanternas da Festa da Primavera.'
  ],
  futureHooks: [
    'Os Mineiros Perdidos das Minas Abandonadas de Martek!',
    'O Mistério da Floresta Darkenwold nos arredores de Vale Brecken.'
  ]
};

// 10 FICHAS PRÉ-DEFINIDAS OFICIAIS HERO KIDS (v3.1 Build 121, págs. 33–37 — Regra dos 4 Dados + Identidade Neutra)
export const DEFAULT_CHARACTERS: Character[] = [
  {
    id: 'hk-guerreiro-espada',
    name: 'Guerreiro(a) (Espada) — Ficha Pré-Definida',
    customName: '',
    species: 'Humano(a)',
    characterClass: 'Guerreiro(a) — Espada',
    appearance: 'Túnica de guarda, ombreiras de couro, escudo redondo e espada confiável.',
    personality: 'Corajoso(a), leal e sempre pronto(a) para proteger os amigos na linha de frente.',
    backstory: 'Treinou nos pátios de Vale Brecken para defender os moradores e viajar em equipe.',
    combatPools: { melee: 2, ranged: 0, magic: 0, armor: 2 },
    movement: 4,
    maxHp: 3,
    currentHp: 3,
    normalAction: 'Golpe Cortante (Corpo a Corpo): Ataque corpo a corpo em um alvo adjacente.',
    specialAction: {
      name: 'Ataque Redemoinho',
      description: 'Distribua seus dados de ataque corpo a corpo para atingir múltiplos alvos adjacentes.'
    },
    bonusAbility: {
      name: 'Trabalho em Equipe',
      description: 'Quando o alvo estiver em combate, seus ataques contra esse alvo ganham 1 dado extra.'
    },
    spellsOrTricks: [],
    skills: ['Rastreamento'],
    equipment: [
      '2 Poções de Cura (Restaura saúde completa)',
      'Comida (Petiscos para distrair monstros)'
    ],
    weapons: ['Espada e Escudo'],
    weaknessOrQuirk: 'Sempre confere se todo o grupo está junto antes de abrir uma porta nova.',
    personalGoal: 'Proteger os amigos e explorar os segredos do Vale Brecken.',
    notes: ''
  },
  {
    id: 'hk-guerreiro-machado',
    name: 'Guerreiro(a) (Machado) — Ficha Pré-Definida',
    customName: '',
    species: 'Humano(a)',
    characterClass: 'Guerreiro(a) — Machado',
    appearance: 'Ombreiras metálicas, botas forradas com pele e um grande machado de batalha.',
    personality: 'Determinado(a), direto(a) e excelente em liderar conversas difíceis.',
    backstory: 'Cresceu ouvindo histórias dos exploradores do norte e carrega seu machado com orgulho.',
    combatPools: { melee: 2, ranged: 0, magic: 0, armor: 2 },
    movement: 4,
    maxHp: 3,
    currentHp: 3,
    normalAction: 'Golpe Devastador (Corpo a Corpo): Ataque corpo a corpo em um alvo adjacente.',
    specialAction: {
      name: 'Ataque Redemoinho',
      description: 'Distribua seus dados de ataque corpo a corpo para atingir múltiplos alvos adjacentes.'
    },
    bonusAbility: {
      name: 'Trabalho em Equipe',
      description: 'Quando o alvo estiver em combate, seus ataques contra esse alvo ganham 1 dado extra.'
    },
    spellsOrTricks: [],
    skills: ['Persuasão'],
    equipment: [
      '2 Poções de Cura (Restaura saúde completa)',
      'Corda (Para superar obstáculos no terreno)'
    ],
    weapons: ['Machado Grande'],
    weaknessOrQuirk: 'Gosta de tentar convencer os monstros a desistirem antes do combate.',
    personalGoal: 'Tornar-se um(a) grande herói(na) reconhecido(a) por todo o vale.',
    notes: ''
  },
  {
    id: 'hk-cacador-laco',
    name: 'Caçador(a) (Chicote / Laço) — Ficha Pré-Definida',
    customName: '',
    species: 'Humano(a)',
    characterClass: 'Caçador(a) — Chicote / Laço',
    appearance: 'Vestes coloridas com remendos de aventura e um longo laço ou chicote versátil.',
    personality: 'Astuto(a), curioso(a) e cheio(a) de histórias antigas na ponta da língua.',
    backstory: 'Aprendeu a usar seu laço ágil para alcançar lugares altos e puxar objetos distantes.',
    combatPools: { melee: 0, ranged: 2, magic: 0, armor: 1 },
    movement: 4,
    maxHp: 3,
    currentHp: 3,
    normalAction: 'Chicotada / Laço Veloz (À Distância): Ataque à distância em um alvo até 6 casas de distância (1 dado a menos contra alvos adjacentes).',
    specialAction: {
      name: 'Laço',
      description: 'Ataque em um alvo até 6 casas de distância (mas não adjacente); se acertar, o alvo não sofre dano, mas é puxado para uma casa vazia mais próxima de você.'
    },
    bonusAbility: {
      name: 'Enredado',
      description: 'Ao se defender de ataques corpo a corpo, você ganha 1 dado extra de armadura.'
    },
    spellsOrTricks: [],
    skills: ['Conhecimento'],
    equipment: [
      '2 Poções de Cura (Restaura saúde completa)',
      'Ouro (Útil para persuadir personagens)'
    ],
    weapons: ['Chicote / Laço Longo'],
    weaknessOrQuirk: 'Não resiste a um enigma antigo ou livro empoeirado.',
    personalGoal: 'Descobrir lendas escondidas pelo Vale Brecken.',
    notes: ''
  },
  {
    id: 'hk-cacador-arco',
    name: 'Caçador(a) (Arco e Flecha) — Ficha Pré-Definida',
    customName: '',
    species: 'Humano(a) / Elfo(a)',
    characterClass: 'Caçador(a) — Arco e Flecha',
    appearance: 'Capuz verde da floresta, aljava nas costas e arco longo bem balanceado.',
    personality: 'Observador(a), ágil e especialista em seguir rastros na mata.',
    backstory: 'Passou a infância explorando as trilhas da Floresta Darkenwold sem nunca se perder.',
    combatPools: { melee: 0, ranged: 2, magic: 0, armor: 1 },
    movement: 4,
    maxHp: 3,
    currentHp: 3,
    normalAction: 'Disparo de Flecha (À Distância): Ataque à distância em um alvo até 6 casas de distância (1 dado a menos contra alvos adjacentes).',
    specialAction: {
      name: 'Disparo de Flecha Partida',
      description: 'Distribua seus dados de ataque à distância para atingir múltiplos alvos até 6 casas de distância (não pode atacar alvos adjacentes).'
    },
    bonusAbility: {
      name: 'Manobra Evasiva',
      description: 'Quando você sofre dano de um ataque, você pode se mover 1 casa imediatamente.'
    },
    spellsOrTricks: [],
    skills: ['Rastreamento'],
    equipment: [
      '2 Poções de Cura (Restaura saúde completa)',
      'Corda (Para superar obstáculos no terreno)'
    ],
    weapons: ['Arco e Flechas'],
    weaknessOrQuirk: 'Sempre analisa pegadas no chão antes de dar o próximo passo.',
    personalGoal: 'Mapear cada trilha segura ao redor de Rivenshore.',
    notes: ''
  },
  {
    id: 'hk-bruxo-fogo',
    name: 'Bruxo(a) do Fogo — Ficha Pré-Definida',
    customName: '',
    species: 'Humano(a)',
    characterClass: 'Bruxo(a) do Fogo',
    appearance: 'Vestes em tons quentes de vermelho e dourado com faíscas brilhando nas mãos.',
    personality: 'Enérgico(a), estudioso(a) e determinado(a) a superar qualquer desafio.',
    backstory: 'Estudou magia elemental e história antiga com os sábios do vale.',
    combatPools: { melee: 0, ranged: 0, magic: 2, armor: 1 },
    movement: 4,
    maxHp: 3,
    currentHp: 3,
    normalAction: 'Seta Flamejante (Mágico): Ataque mágico em um alvo até 4 casas de distância.',
    specialAction: {
      name: 'Explosão Flamejante',
      description: 'Realize um ataque mágico com 1 dado em todos os alvos adjacentes, incluindo inimigos e aliados.'
    },
    bonusAbility: {
      name: 'Surto de Poder',
      description: 'Quando você não estiver com a saúde completa, seus ataques mágicos ganham 1 dado extra.'
    },
    spellsOrTricks: ['Criar pequenas chamas ou faíscas para iluminar locais escuros (narrativo)'],
    skills: ['Conhecimento'],
    equipment: [
      '2 Poções de Cura (Restaura saúde completa)',
      'Comida (Petiscos para distrair monstros)'
    ],
    weapons: ['Magia das Chamas'],
    weaknessOrQuirk: 'Fica empolgado(a) demais perto de mistérios antigos.',
    personalGoal: 'Dominar os segredos da magia com responsabilidade.',
    notes: ''
  },
  {
    id: 'hk-bruxo-agua',
    name: 'Bruxo(a) da Água — Ficha Pré-Definida',
    customName: '',
    species: 'Humano(a) / Elfo(a)',
    characterClass: 'Bruxo(a) da Água',
    appearance: 'Manto azul-celeste com detalhes de gelo e um fluxo mágico de água nas mãos.',
    personality: 'Sereno(a), inteligente e estratégico(a) na hora de ajudar o grupo.',
    backstory: 'Aprendeu a controlar água e gelo observando as correntezas do Rio Camarva.',
    combatPools: { melee: 0, ranged: 0, magic: 2, armor: 1 },
    movement: 4,
    maxHp: 3,
    currentHp: 3,
    normalAction: 'Chicote de Água (Mágico): Ataque mágico em um alvo até 4 casas de distância.',
    specialAction: {
      name: 'Ricocheteio de Água',
      description: 'Distribua seus dados mágicos para realizar ataques mágicos em múltiplos alvos até 4 casas de distância.'
    },
    bonusAbility: {
      name: 'Golpe Congelante',
      description: 'Quando você rolar um 6 em um dado de ataque, seu alvo não pode se mover durante o próximo turno dele.'
    },
    spellsOrTricks: ['Refrescar água ou formar pequenos cristais de gelo (narrativo)'],
    skills: ['Conhecimento'],
    equipment: [
      '2 Poções de Cura (Restaura saúde completa)',
      'Ouro (Útil para persuadir personagens)'
    ],
    weapons: ['Magia das Águas'],
    weaknessOrQuirk: 'Adora parar para observar riachos, fontes e piscinas subterrâneas.',
    personalGoal: 'Desvendar os enigmas antigos espalhados pelo vale.',
    notes: ''
  },
  {
    id: 'hk-brutamonte',
    name: 'Brutamonte — Ficha Pré-Definida',
    customName: '',
    species: 'Humano(a)',
    characterClass: 'Brutamonte',
    appearance: 'Martelo pesado apoiado no ombro, cinto largo e olhar simpático e forte.',
    personality: 'Extremamente forte, leal e surpreendentemente gentil nas conversas.',
    backstory: 'Sempre ajuda a levantar carroças presas na lama e abrir passagens bloqueadas.',
    combatPools: { melee: 3, ranged: 0, magic: 0, armor: 1 },
    movement: 4,
    maxHp: 3,
    currentHp: 3,
    normalAction: 'Pancada de Martelo (Corpo a Corpo): Ataque corpo a corpo em um alvo adjacente.',
    specialAction: {
      name: 'Repulsão',
      description: 'Ataque corpo a corpo em um alvo adjacente usando 1 dado a menos; se o ataque acertar, o alvo também é empurrado para trás 4 casas.'
    },
    bonusAbility: {
      name: 'Retaliação',
      description: 'Quando você acerta um alvo que o causou dano desde seu último turno, você causa 2 de dano.'
    },
    spellsOrTricks: [],
    skills: ['Persuasão'],
    equipment: [
      '2 Poções de Cura (Restaura saúde completa)',
      'Comida (Petiscos para distrair monstros)'
    ],
    weapons: ['Martelo Pesado'],
    weaknessOrQuirk: 'Fica com fome depois de empurrar qualquer pedra grande.',
    personalGoal: 'Usar sua força imensa apenas para proteger quem precisa.',
    notes: ''
  },
  {
    id: 'hk-ladino',
    name: 'Ladino(a) — Ficha Pré-Definida',
    customName: '',
    species: 'Humano(a) / Pequenino(a)',
    characterClass: 'Ladino(a)',
    appearance: 'Capuz marrom discreto, botas silenciosas e adagas leves de arremesso.',
    personality: 'Rápido(a), observador(a), curioso(a) e imbatível para passar sem ser notado(a).',
    backstory: 'Consegue escalar muros e atravessar corredores cheios sem derrubar um único barril.',
    combatPools: { melee: 0, ranged: 2, magic: 0, armor: 1 },
    movement: 5,
    maxHp: 3,
    currentHp: 3,
    normalAction: 'Adagas Velozes (À Distância): Ataque à distância em um alvo até 6 casas de distância (1 dado a menos contra alvos adjacentes).',
    specialAction: {
      name: 'Ataque Sorrateiro',
      description: 'Se um alvo até 6 casas de distância (mas não adjacente) estiver em combate, você pode realizar um ataque à distância contra esse alvo com 1 dado extra.'
    },
    bonusAbility: {
      name: 'Ágil',
      description: 'Você pode mover-se até 5 casas durante seu turno, ignorando obstáculos, inimigos e aliados.'
    },
    spellsOrTricks: [],
    skills: ['Furtividade'],
    equipment: [
      '2 Poções de Cura (Restaura saúde completa)',
      'Corda (Para superar obstáculos no terreno)'
    ],
    weapons: ['Adagas Velozes'],
    weaknessOrQuirk: 'Não consegue passar por um baú ou porta misteriosa sem espiar primeiro.',
    personalGoal: 'Encontrar passagens secretas e ajudar o grupo a superar armadilhas.',
    notes: ''
  },
  {
    id: 'hk-curandeiro',
    name: 'Curandeiro(a) — Ficha Pré-Definida',
    customName: '',
    species: 'Humano(a)',
    characterClass: 'Curandeiro(a)',
    appearance: 'Túnica verde de viajante, bolsa com ervas especiais e cajado simples de madeira.',
    personality: 'Cuidadoso(a), sábio(a) e sempre atento(a) à saúde dos companheiros.',
    backstory: 'Aprendeu a preparar poções e usar magia curativa para manter os aventureiros seguros.',
    combatPools: { melee: 0, ranged: 0, magic: 2, armor: 1 },
    movement: 4,
    maxHp: 3,
    currentHp: 3,
    normalAction: 'Luz Ardente (Mágico): Ataque mágico em um alvo até 4 casas de distância.',
    specialAction: {
      name: 'Toque de Cura',
      description: 'Remova 1 dano de você mesmo(a) ou de um aliado adjacente.'
    },
    bonusAbility: {
      name: 'Fabricante de Poções',
      description: 'Após um encontro, você pode repor 1 poção que você ou um aliado tenha usado.'
    },
    spellsOrTricks: ['Usar luz suave do cajado para reconfortar aliados'],
    skills: ['Conhecimento'],
    equipment: [
      '2 Poções de Cura (Restaura saúde completa)',
      'Ervas (Ingrediente-chave para fazer poções de cura)'
    ],
    weapons: ['Cajado de Luz'],
    weaknessOrQuirk: 'Sempre lembra os colegas de levarem água e descansarem após cada encontro.',
    personalGoal: 'Garantir que ninguém volte ferido de uma missão.',
    notes: ''
  },
  {
    id: 'hk-cavaleiro',
    name: 'Cavaleiro(a) — Ficha Pré-Definida',
    customName: '',
    species: 'Humano(a)',
    characterClass: 'Cavaleiro(a)',
    appearance: 'Armadura completa resistente, escudo firme, elmo leve e espada curta.',
    personality: 'Protetor(a), paciente e sempre pronto(a) a defender um amigo em perigo.',
    backstory: 'Recebeu seu escudo dos antigos guardiões de Rivenshore para proteger o grupo.',
    combatPools: { melee: 1, ranged: 0, magic: 0, armor: 3 },
    movement: 4,
    maxHp: 3,
    currentHp: 3,
    normalAction: 'Golpe Defensivo (Corpo a Corpo): Ataque corpo a corpo em um alvo adjacente.',
    specialAction: {
      name: 'Ataque de Retaliação',
      description: 'Se um alvo adjacente atacou você desde o seu último turno, você pode realizar um ataque corpo a corpo nesse alvo com 1 dado extra.'
    },
    bonusAbility: {
      name: 'Defensor',
      description: 'Quando um aliado adjacente é atingido, você pode receber o dano no lugar do aliado.'
    },
    spellsOrTricks: [],
    skills: ['Persuasão'],
    equipment: [
      '2 Poções de Cura (Restaura saúde completa)',
      'Ouro (Útil para persuadir personagens)'
    ],
    weapons: ['Espada e Armadura Completa'],
    weaknessOrQuirk: 'Mantém a armadura brilhando mesmo depois de atravessar cavernas lamacentas.',
    personalGoal: 'Proteger seus aliados até o fim de cada aventura.',
    notes: ''
  }
];

export const DEFAULT_NPCS: NPC[] = [
  {
    id: 'npc-salvia',
    name: 'Vovó Sálvia',
    role: 'Herbalista e Alquimista de Vale Brecken',
    appearance: 'Senhora sorridente com óculos redondos e avental cheio de bolsos com ervas perfumadas.',
    personality: 'Acolhedora e paciente com os jovens aventureiros.',
    speechStyle: 'Fale com voz suave e afetuosa, gesticulando devagar com as mãos.',
    backstory: 'Conhece cada trilha e planta curativa de Vale Brecken há décadas.',
    goal: 'Ajudar os heróis a prepararem a Poção de Camomila para o dragão.',
    relationToPlayers: 'Trata os jovens heróis com muito carinho e confiança.',
    cluesAndInfo: [
      'O Dragão Pipoca só engoliu a pimenta por travessura acidental do gnomo Gribble.',
      'O Golias de Musgo adora música calma e flores amarelas.'
    ],
    hiddenSecret: 'Guarda biscoitos de aveia deliciosos no bolso para dar depois da missão.',
    possibleInteractions: [
      'Ensina a preparar poções com ervas e confere se todos têm suas 2 Poções de Cura.'
    ],
    relevantForMap: false
  },
  {
    id: 'npc-barnabe',
    name: 'Barnabé, o Padeiro',
    role: 'Padeiro de Vale Brecken',
    appearance: 'Homem corpulento com bigode empoeirado de farinha e gorro de padeiro.',
    personality: 'Animado, falante e sempre preocupado com seus pães e tortas.',
    speechStyle: 'Fale rápido com exclamações engraçadas: "Pelas barbas do fermento!".',
    backstory: 'Prepara todos os doces das festas de Vale Brecken.',
    goal: 'Recuperar as cestas de pães e tortas que saíram flutuando.',
    relationToPlayers: 'Adora os jovens heróis e sempre oferece lanches.',
    cluesAndInfo: [
      'Viu Gribble correndo na direção da floresta com uma pipa roxa.',
      'Os duendes bloquearam a ponte do rio pedindo charadas ou comida.'
    ],
    hiddenSecret: 'Coloca canela secreta na massa dos bolinhos.',
    possibleInteractions: ['Oferece comida de viagem para quem ajudar a descer os bolinhos.'],
    relevantForMap: false
  },
  {
    id: 'npc-gribble',
    name: 'Gribble, o Gnomo Trapalhão',
    role: 'Inventor e Acompanhante Resgatado',
    appearance: 'Baixinho, orelhas pontudas, chapéu roxo grande e cinto com ferramentas.',
    personality: 'Agitado, fala rápido e quer consertar a bagunça que causou.',
    speechStyle: 'Fale bem rapidinho: "N-não foi por mal, a pimenta caiu sozinha!"',
    backstory: 'Queria fazer fogos coloridos para alegrar a festa da primavera.',
    goal: 'Mover-se com os heróis na colina para ajudar a preparar o chá de camomila de Pipoca.',
    relationToPlayers: 'Pede ajuda aos heróis quando fica preso nos galhos e depois acompanha o grupo no mapa final.',
    cluesAndInfo: [
      'A pimenta cósmica só passa com chá morno de camomila.',
      'Existe uma passagem lateral na caverna para evitar armadilhas.'
    ],
    hiddenSecret: 'Tem medo de lugares escuros e fica muito grato por companhia.',
    possibleInteractions: ['Ajuda a carregar o caldeirão de chá na grade tática após ser resgatado.'],
    relevantForMap: true
  }
];

export const DEFAULT_CREATURES: Creature[] = [
  {
    id: 'creature-duendes',
    name: 'Duende Pescador (Lacaio)',
    monsterType: 'Lacaio',
    appearance: 'Duende baixinho com galochas amarelas, vara de pescar e chapéu de palha.',
    story: 'Pesca no Rio Prateado e adora pregar peças em quem tenta atravessar a ponte.',
    behavior: 'Ataca em grupo ou se esconde atrás de arbustos para ganhar Cobertura.',
    difficulty: 'Fácil (Fraco / Lacaio 1 Caixa)',
    hp: 1,
    movement: 4,
    combatPools: { melee: 1, ranged: 0, magic: 0, armor: 1 },
    normalAttack: 'Vara de Pesca (Corpo a Corpo 1d6 contra alvo adjacente)',
    weakness: 'Não resiste a uma charada em rima ou comida gostosa.',
    peacefulSolutions: [
      'Responder à charada ou oferecer Comida da mochila (Teste de Persuasão).'
    ],
    rewards: ['Passagem livre pela ponte', 'Moeda de Ouro'],
    miniatureCount: 4
  },
  {
    id: 'creature-morcego',
    name: 'Morcego das Cavernas (Lacaio)',
    monsterType: 'Lacaio',
    appearance: 'Morcego roxo-azulado com asas largas que brilham levemente no escuro da caverna.',
    story: 'Mora no teto da Caverna dos Cristais e fica agitado com o barulho dos soluços do dragão.',
    behavior: 'Voa sobre obstáculos e mergulha em rasantes rápidos contra os heróis.',
    difficulty: 'Fácil (Fraco / Lacaio 1 Caixa)',
    hp: 1,
    movement: 4,
    combatPools: { melee: 1, ranged: 0, magic: 0, armor: 2 },
    normalAttack: 'Rasante Vampírico (Corpo a Corpo 1d6 contra alvo adjacente)',
    specialAction: 'Apetite por Movimento: Se acertar, pode voar 2 casas após atacar.',
    bonusAbility: 'Voador: Pode voar sobre obstáculos e inimigos na grade.',
    weakness: 'Fica distraído se alguém acender uma luz suave ou jogar frutinhas.',
    peacefulSolutions: [
      'Oferecer frutas da mochila ou imitar um chamado amigável (Teste de Intuição).'
    ],
    rewards: ['Acesso livre ao salão central'],
    miniatureCount: 4
  },
  {
    id: 'creature-golias',
    name: 'Golias, Guardião de Musgo (Forte)',
    monsterType: 'Monstro Forte',
    appearance: 'Gigante feito de pedras redondas cobertas de musgo macio e margaridas.',
    story: 'Guardião antigo da caverna que protege as flores e cristais de Vale Brecken.',
    behavior: 'Fica no centro da caverna bloqueando a passagem, mas nunca ataca sem motivo.',
    difficulty: 'Forte (3 Caixas)',
    hp: 3,
    movement: 4,
    combatPools: { melee: 2, ranged: 0, magic: 0, armor: 2 },
    normalAttack: 'Braço de Pedra (Corpo a Corpo 2d6, pode empurrar 1 casa)',
    specialAction: 'Golpe no Chão: Tenta derrubar heróis adjacentes (deixa Caído: -1 dado até levantar).',
    bonusAbility: 'Pele de Pedra: Armadura 2d6.',
    weakness: 'Ama canções calmas e flores silvestres.',
    peacefulSolutions: [
      'Oferecer flores ou tocar música (Teste de Persuasão / Artesanato).',
      'Explicar que estão ali para ajudar o Dragão Pipoca.'
    ],
    rewards: ['Lágrima de Cristal Cintilante'],
    miniatureCount: 1
  },
  {
    id: 'creature-pipoca',
    name: 'Pipoca, Dragão das Nuvens (Chefão)',
    monsterType: 'Chefão',
    appearance: 'Dragão jovem de escamas esmeralda e asas brilhantes que solta bolhas de soluço.',
    story: 'Guardião gentil da colina que engoliu pimenta cósmica por acidente.',
    behavior: 'Soluça baforadas mágicas de até 4 casas quando está assustado.',
    difficulty: 'Desafiadora (Chefão 4 Caixas)',
    hp: 4,
    movement: 4,
    combatPools: { melee: 2, ranged: 0, magic: 2, armor: 2 },
    normalAttack: 'Soluço Mágico (Magia 2d6 em alvo a até 4 casas)',
    specialAction: 'Espirro de Faíscas: Atinge o alvo a até 4 casas e adjacentes.',
    weakness: 'Fica calmo ao sentir cheiro de chá de camomila.',
    peacefulSolutions: [
      'Servir a Poção de Camomila na bacia gigante e acalmá-lo com carinho (Teste de Persuasão / Intuição).'
    ],
    rewards: ['Amizade eterna do dragão', 'Passeio nas nuvens sobre Vale Brecken'],
    miniatureCount: 1
  }
];

export const DEFAULT_MAP_POIS: MapPointOfInterest[] = [
  {
    id: 'poi-village',
    mapId: 'map-eldoria-regional',
    title: 'Praça de Vale Brecken (Mercado)',
    description: 'Casas de madeira, padaria do Barnabé, Taverna do Cão Saltitante e o sino da torre.',
    gmSecret: 'Sob a barraca central há um atalho que leva direto para a saída do riacho.',
    d6Test: 'Teste de Habilidade (Força + Atletismo): 1 base + Corpo a Corpo + 1 (Atletismo) vs Normal 5.',
    gridCoordinates: 'Grade A1 a D5 (10x10 casas)',
    xPercent: 54,
    yPercent: 56,
    type: 'village'
  },
  {
    id: 'poi-woods',
    mapId: 'map-eldoria-regional',
    title: 'Bosque dos Cogumelos (Grade Tática 1)',
    description: 'Trilha entre troncos largos que oferecem Cobertura e cogumelos luminescentes.',
    gmSecret: '3 Duendes Lacaios (1 caixa cada) estão atrás das árvores.',
    d6Test: 'Teste de Habilidade (Inteligência + Rastreamento): 1 base + Magia + 1 (Rastreamento) vs Fácil 4.',
    gridCoordinates: 'Grade E1 a H6 (Encontro Tático 1)',
    xPercent: 20,
    yPercent: 30,
    type: 'forest'
  },
  {
    id: 'poi-stone-circle',
    mapId: 'map-eldoria-regional',
    title: 'Círculo de Monólitos de Vale Brecken',
    description: 'Pedras antigas em círculo com gravuras dos antigos guardiões do vale.',
    gmSecret: 'Se os heróis analisarem as runas, descobrem uma pista para o caminho da caverna.',
    d6Test: 'Teste de Habilidade (Inteligência + Conhecimento): 1 base + Magia + 1 vs Normal 5.',
    gridCoordinates: 'Grade B7 a E10',
    xPercent: 16,
    yPercent: 78,
    type: 'ruins'
  },
  {
    id: 'poi-river-bridge',
    mapId: 'map-eldoria-regional',
    title: 'Ponte do Rio Prateado (Grade Tática 2)',
    description: 'Ponte de pedra de 2 casas de largura sobre o riacho cristalino.',
    gmSecret: 'A água ao redor é terreno difícil (custa 2 casas de movimento por casa).',
    d6Test: 'Enigma ou Combate com 2 Duendes Pescadores (1 caixa) e 2 Morcegos das Cavernas (1 caixa).',
    gridCoordinates: 'Grade F6 a J9',
    xPercent: 74,
    yPercent: 46,
    type: 'water'
  },
  {
    id: 'poi-crystal-hills',
    mapId: 'map-eldoria-regional',
    title: 'Caverna dos Cristais e Ninho das Nuvens',
    description: 'Montanha esmeralda com pilares de pedra que bloqueiam linha de visão e dão cobertura.',
    gmSecret: 'O Golias guarda a Lágrima de Cristal no centro da caverna.',
    d6Test: 'Encontro com Golias (3 caixas) e Dragão Pipoca (4 caixas).',
    gridCoordinates: 'Grade J1 a N6 (Encontro Final)',
    xPercent: 88,
    yPercent: 26,
    type: 'danger'
  }
];

export const FUN_MAGIC_ITEMS = [
  {
    name: 'Poção de Cura (Item Oficial Hero Kids)',
    description: 'Frasco mágico essencial que todo herói carrega na mochila.',
    effect: 'Restaura o herói (ou aliado adjacente) à SAÚDE COMPLETA (remove todos os danos, inclusive Nocauteado)!',
    d6Rule: 'Oficial (Manual v3.1): Gasta 1 ação para beber ou entregar a um aliado adjacente.'
  },
  {
    name: 'Ervas de Cura (Item Oficial Hero Kids)',
    description: 'Folhas aromáticas usadas por curandeiros e exploradores.',
    effect: 'Permite preparar uma Poção de Cura durante um descanso curto entre encontros.',
    d6Rule: 'Oficial (Manual v3.1): Ícone de Inventário Ervas / Habilidade Fabricante de Poções.'
  },
  {
    name: 'Corda / Comida / Ouro (Itens Oficiais de Inventário)',
    description: 'Equipamentos básicos da mochila que garantem bônus em testes fora de combate.',
    effect: 'Concedem +1 dado extra em Testes de Habilidade relevantes (escalar com Corda, distrair animais com Comida, negociar com Ouro).',
    d6Rule: 'Oficial (Manual v3.1, p. 13-14): 1 base + Característica + 1 pelo Item relevante.'
  },
  {
    name: 'Machado do Invasor / Bomba (Tesouros de Aventura)',
    description: 'Equipamentos especiais encontrados em baús ou recompensas de aventura.',
    effect: 'Podem conceder +1 dado em um ataque específico ou ataque em área único.',
    d6Rule: 'Oficial / Recompensa de Aventura (uso limitado ou especial definido pelo Mestre).'
  },
  {
    name: 'Escudo de Estrela Cadente (Sugestão / Regra da Casa)',
    description: 'Escudo leve encantado que brilha quando bloqueia um golpe.',
    effect: 'Concede +1 dado temporário na reserva de Armadura uma vez por encontro.',
    d6Rule: 'Regra da Casa (Opcional): Não faz parte do manual básico v3.1; use se quiser recompensar o grupo.'
  },
  {
    name: 'Bota das Cócegas Velozes (Sugestão / Regra da Casa)',
    description: 'Botinhas amarelas com pequenas asas bordadas.',
    effect: 'Aumenta temporariamente o movimento na grade de 4 para 6 casas por 1 encontro.',
    d6Rule: 'Regra da Casa (Opcional): Adaptação narrativa divertida para recompensar crianças.'
  }
];

export const DEFAULT_CAMPAIGN_HISTORY: CampaignHistoryEntry[] = [
  {
    id: 'hist-sessao-1',
    date: '15/10/2026',
    sessionNumber: 1,
    sessionTitle: 'Sessão 1: O Alarme Rosa em Vale Brecken',
    keyEvents:
      'Os heróis mirins se reuniram na praça de Vale Brecken quando o sino começou a soltar bolhas rosas. Ajudaram o padeiro Barnabé a resgatar as bandejas de doces, visitaram a cabana da Vovó Sálvia e enfrentaram os Duendes Travessos na entrada do bosque.',
    playerDecisions:
      'Em vez de apenas lutar, o grupo ofereceu comida de viagem e respondeu à charada dos duendes, conquistando passagem livre e descobrindo as pegadas roxas com um teste de Rastreamento.',
    completedQuests: [
      'Salvar os doces da praça de Vale Brecken',
      'Receber a receita da Poção Calmante da Vovó Sálvia',
      'Superar o encontro no Bosque dos Cogumelos',
      'Colher a Flor de Mel Dourada'
    ],
    itemsDiscovered: [
      'Flor de Mel Dourada (Ingrediente 1)',
      '2 Poções de Cura garantidas na mochila de cada herói'
    ],
    characterEvolutionNotes:
      'Todos os heróis encerraram a sessão com as 3 caixas de saúde limpas após um descanso curto!',
    npcsMet: ['Barnabé, o Padeiro', 'Vovó Sálvia', 'Gribble (avistado voando)'],
    secretsUncovered: [
      'O Dragão Pipoca só precisa de chá de camomila para parar de soluçar',
      'Gribble não teve má intenção'
    ],
    pendingTasks:
      'Atravessar a Ponte do Rio Prateado e entrar na Caverna dos Cristais para encontrar o Golias de Musgo.'
  }
];

export const DEFAULT_PRINTABLE_CARDS: PrintableCard[] = [
  {
    id: 'card-hk-pocao',
    type: 'item',
    title: 'Poção de Cura Oficial (Hero Kids v3.1)',
    subtitle: 'Item Essencial de Inventário',
    description:
      'Frasco com líquido mágico brilhante. Gaste 1 ação para beber ou entregar a um aliado adjacente.',
    rulesD6: 'Restaura o herói à SAÚDE COMPLETA (remove todas as caixas de dano, inclusive Nocauteado!).',
    quoteOrHint: 'Cada herói começa com 2 Poções de Cura na ficha!',
    iconName: 'Heart'
  },
  {
    id: 'card-hk-redemoinho',
    type: 'ability',
    title: 'Ataque Redemoinho',
    subtitle: 'Ação Especial — Guerreiro(a)',
    description:
      'Gire sua arma e atinja todos os inimigos que estiverem nas casas adjacentes ao seu redor!',
    rulesD6: 'Rola seus dados de Corpo a Corpo separadamente contra a Armadura de cada inimigo adjacente.',
    quoteOrHint: 'Ideal para enfrentar grupos de Lacaios de 1 caixa!',
    iconName: 'Sword'
  },
  {
    id: 'card-hk-explosao',
    type: 'ability',
    title: 'Explosão Flamejante',
    subtitle: 'Ação Especial — Bruxo(a) do Fogo',
    description:
      'Lança uma esfera de faíscas até 4 casas de distância que ilumina tudo ao explodir.',
    rulesD6: 'Alcance de até 4 casas. Ataca o alvo principal e todos os inimigos adjacentes a ele.',
    quoteOrHint: 'Lembrete oficial: Magias em Hero Kids têm alcance de até 4 casas!',
    iconName: 'Sparkles'
  },
  {
    id: 'card-hk-flecha-part',
    type: 'ability',
    title: 'Disparo de Flecha Partida',
    subtitle: 'Ação Especial — Caçador(a) / Arqueiro(a)',
    description:
      'Prenda duas flechas ao mesmo tempo no arco e mire em dois alvos visíveis.',
    rulesD6: 'Alcance de até 6 casas (sofre -1 dado contra alvos adjacentes). Ataca 2 alvos diferentes!',
    quoteOrHint: 'Mantenha distância estratégica na grade!',
    iconName: 'Wind'
  },
  {
    id: 'card-hk-toque-cura',
    type: 'ability',
    title: 'Toque de Cura',
    subtitle: 'Ação Especial — Curandeiro(a)',
    description:
      'Toque o ombro de um amigo adjacente com luz acolhedora para aliviar os ferimentos na hora.',
    rulesD6: 'Remove 1 caixa de dano de um aliado adjacente (de Nocauteado para Ferido, ou Ferido para Machucado, ou Machucado para Saudável).',
    quoteOrHint: 'Diferente da Poção (que cura tudo), o Toque de Cura remove 1 dano por ação.',
    iconName: 'Heart'
  },
  {
    id: 'card-hk-pista',
    type: 'clue',
    title: 'Charada dos Duendes do Rio',
    subtitle: 'Cartão de Pista de Vale Brecken',
    description:
      '"O que tem escamas mas não nada no mar, tem uma coroa mas não é rei, e quando você corta na hora do lanche todo mundo sorri?"',
    rulesD6: 'Teste de Habilidade opcional (Intuição/Conhecimento): 1 base + Magia + 1 Habilidade vs Fácil 4. Resposta: Abacaxi!',
    quoteOrHint: 'Entregue este cartão físico para as crianças lerem juntas na mesa!',
    iconName: 'FileText'
  }
];

export const DEFAULT_ADVENTURE_MAPS: AdventureMap[] = [
  {
    id: 'map-eldoria-regional',
    title: '1. Vale Brecken (Mapa Regional de Exploração)',
    subtitle: 'Visão Panorâmica de Viagem entre a Vila, o Bosque e as Colinas',
    type: 'regional',
    imageUrl: '/images/map_enchanted_valley_1794265429992.jpg',
    campaignId: 'dragao-solucante-herokids',
    campaignName: 'O Mistério do Dragão Soluçante',
    description:
      'Mapa panorâmico para os jogadores acompanharem a jornada entre Vale Brecken, o Bosque dos Cogumelos, a Ponte do Rio Prateado e as Colinas dos Cristais.',
    gridLegend: [
      {
        location: '1. Vila de Vale Brecken',
        description: 'Praça central, Taverna do Cão Saltitante e cabana da Vovó Sálvia.',
        d6Rule: 'Descanso curto remove 1 dano'
      },
      {
        location: '2. Bosque dos Cogumelos',
        description: 'Trilha entre troncos largos que servem de Cobertura.',
        d6Rule: 'Terreno difícil custa 2 de movimento'
      },
      {
        location: '3. Ponte do Rio Prateado',
        description: 'Ponte de pedra estreita sobre o rio cristalino.',
        d6Rule: 'Persuasão ou Combate na grade'
      },
      {
        location: '4. Caverna dos Cristais',
        description: 'Entrada das colinas onde estão o Golias e Pipoca.',
        d6Rule: 'Encontro final na grade'
      }
    ]
  },
  {
    id: 'map-crystal-cave-tactical',
    title: '2. Caverna dos Cristais (Grade Tática Hero Kids)',
    subtitle: 'Mapa de Batalha com Grade de Casas (Movimento Padrão: 4 Casas)',
    type: 'tactical_grid',
    imageUrl: '/images/map_crystal_cave_1794418200112.jpg',
    campaignId: 'dragao-solucante-herokids',
    campaignName: 'O Mistério do Dragão Soluçante',
    description:
      'Mapa tático em grade quadrada para combate e exploração presencial. Cada casa corresponde a 1 passo de movimento (4 casas padrão, 5 para Ladino). Inclui riacho, ponte, estalactites de Cobertura e baús de tesouro.',
    gridLegend: [
      {
        location: '1. Entrada dos Cristais',
        description: 'Ponto de chegada dos heróis. Pilares oferecem Cobertura.',
        d6Rule: 'Movimento: 4 casas (Ladino: 5)'
      },
      {
        location: '2. Ponte de Pedra Subterrânea',
        description: 'Passagem estreita sobre o riacho. Água é terreno difícil.',
        d6Rule: 'Terreno difícil = 2 casas de mov.'
      },
      {
        location: '3. Câmara Violeta de Musgo',
        description: 'Área com cogumelos onde inimigos podem se esconder.',
        d6Rule: 'Teste Furtividade vs Normal 5'
      },
      {
        location: '4. Câmara do Tesouro',
        description: 'Local da Lágrima de Cristal e baús com Poções de Cura.',
        d6Rule: 'Poção restaura saúde completa'
      }
    ]
  }
];
