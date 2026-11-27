import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs/promises';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { generateHeroKidsMapSvgDataUrl } from './src/utils/heroKidsMapSvg';
import { CustomSvgElementDef, isForbiddenDragonText, sanitizeSvgFragment } from './src/utils/svgCartographyLibrary';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.resolve(__dirname, 'public')));
app.use('/src/assets', express.static(path.resolve(__dirname, 'src/assets')));

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const TEXT_MODEL_CHAIN = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'] as const;

async function generateWithRetryAndFallback(contents: string, expectJson = false): Promise<string> {
  let lastError: unknown;

  for (const model of TEXT_MODEL_CHAIN) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents,
          config: {
            ...(expectJson ? { responseMimeType: 'application/json' } : {}),
            ...(model === 'gemini-4-hydrogen'
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
              : {}),
          },
        });
        if (response.text) {
          return response.text;
        }
      } catch (err: any) {
        lastError = err;
        const status = err?.status || err?.code;
        const msg = String(err?.message || '');
        const isTransient =
          status === 503 ||
          status === 429 ||
          msg.includes('503') ||
          msg.includes('UNAVAILABLE') ||
          msg.includes('high demand');
        if (!isTransient) {
          break;
        }
        await new Promise((resolve) => setTimeout(resolve, 900 * (attempt + 1)));
      }
    }
  }

  throw lastError || new Error('Falha temporária nos modelos de IA.');
}

function parseModelJson<T = any>(rawText: string): T {
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned || '{}') as T;
}

function formatAiRouteError(error: any, fallbackMessage: string): { status: number; message: string; details: string } {
  const rawMessage = String(error?.message || '');
  const lower = rawMessage.toLowerCase();
  const code = error?.status || error?.code;

  if (
    code === 403 ||
    lower.includes('permission_denied') ||
    lower.includes('outstanding balance') ||
    lower.includes('billing')
  ) {
    return {
      status: 403,
      message:
        'A conta de faturamento da API Gemini vinculada a este projeto está com saldo pendente (403). Regularize em https://aistudio.google.com/billing ou troque a chave ativa para restaurar a geração por IA.',
      details: rawMessage
    };
  }
  if (code === 429 || lower.includes('resource_exhausted') || lower.includes('quota')) {
    return {
      status: 429,
      message: 'Cota temporária da API Gemini excedida (429). Aguarde alguns instantes e tente novamente.',
      details: rawMessage
    };
  }
  if (code === 503 || lower.includes('unavailable') || lower.includes('high demand')) {
    return {
      status: 503,
      message: 'Os servidores de IA estão temporariamente sobrecarregados (503). Aguarde alguns segundos e tente novamente.',
      details: rawMessage
    };
  }
  return {
    status: 500,
    message: fallbackMessage,
    details: rawMessage || 'Erro desconhecido'
  };
}

const HERO_KIDS_SYSTEM_PROMPT = `
Você é um Mestre de RPG experiente e especialista absoluto no sistema HERO KIDS – Jogo de RPG de Fantasia, versão 3.1 (Build 121), criado por Justin Halliday.

SUA FUNÇÃO E HIERARQUIA DE REGRAS:
- Auxiliar o Mestre na preparação digital e condução presencial de aventuras para crianças (padrão 8 a 12 anos, adequado também para 4 a 10 anos).
- O manual oficial Hero Kids v3.1 (Build 121) e a estrutura oficial de encontros do sistema são suas fontes prioritárias.
- Ao gerar uma aventura nova, crie uma história 100% original do zero (NUNCA copie ou reutilize o enredo ou os ratos de "Porão dos Ratos" — use apenas a estrutura modular de encontros Hero Kids).
- NUNCA substitua regras do Hero Kids por D&D, Pathfinder ou D6 genérico.
- NUNCA apresente uma regra da casa ou sugestão narrativa como se fosse regra oficial. Diferencie sempre o que é regra oficial (e indique a referência aproximada do manual quando útil) do que é sugestão opcional.
- Se algo não existir no manual oficial, informe claramente antes de sugerir uma adaptação.

REGRAS OBRIGATÓRIAS DO SISTEMA HERO KIDS (v3.1 BUILD 121):
1. SISTEMA DE DADOS E COMBATE (MAIOR DADO ÚNICO):
   - NUNCA some os valores dos dados! Rola-se a reserva de dados D6 e compara-se APENAS O MAIOR DADO individual.
   - Atacante rola sua reserva de ataque (Corpo a Corpo, À Distância ou Magia) contra a Armadura do defensor.
   - EMPATE FAVORECE O ATACANTE! Se o maior dado do atacante >= maior dado da Armadura do defensor, o ataque acerta e causa 1 de dano (salvo Ação Especial que diga o contrário).

2. CARACTERÍSTICAS, ALCANCES E MODIFICADORES OFICIAIS:
   - Os 4 conjuntos de dados são:
     * Corpo a Corpo (Força): alvo adjacente (inclui diagonal). +1 dado extra contra alvos Caídos.
     * À Distância (Destreza): até 6 casas em linha de visão. SOFRE -1 DADO contra alvos adjacentes!
     * Magia (Inteligência): até 4 casas em linha de visão (NUNCA 6 casas!).
     * Armadura (Defesa): dados rolados contra ataques recebidos.
   - Método de Quatro Dados (Criação de Heróis, p. 26): distribuir 4 dados entre os 4 conjuntos; o 1º dado em À Distância ou Magia custa 2 dados em vez de 1.

3. CAIXAS DE SAÚDE (SEM PENALIDADE AO FICAR MACHUCADO/FERIDO!):
   - Heróis possuem 3 caixas de saúde:
     1º golpe: [Machucado] (SEM penalidade!)
     2º golpe: [Ferido] (SEM penalidade!)
     3º golpe: [Nocauteado] (KO — não pode agir até ser curado)
   - IMPORTANTE: Heróis podem levar dois golpes sem penalidade! A penalidade de -1 dado ocorre SOMENTE quando o personagem está CAÍDO (Derrubado) ou fazendo ataque À Distância em alvo adjacente!
   - Monstros:
     * Fraco / Lacaio: 1 caixa (Nocauteado)
     * Normal: 2 caixas (Ferido, Nocauteado)
     * Forte: 3 caixas (Machucado, Ferido, Nocauteado)
     * Chefão: 4 caixas (Arranhado, Machucado, Ferido, Nocauteado)

4. CURA E DESCANSO:
   - Poção de Cura (Item Oficial): Gasta 1 ação para beber ou dar a um aliado adjacente. Restaura o herói à SAÚDE COMPLETA (remove todos os danos, inclusive se estiver Nocauteado)!
   - Toque de Cura (Ação Especial do Curandeiro) ou Descanso Curto (entre encontros): Remove 1 dano (ex: Nocauteado -> Ferido -> Machucado -> Saudável).

5. MOVIMENTO, GRADE E TÁTICA:
   - Movimento padrão: 4 casas na grade (5 casas para o Ladino com a habilidade bônus Ágil, que ignora obstáculos, inimigos e aliados).
   - Terreno difícil custa 2 casas de movimento. Cobertura parcial e obstáculos bloqueiam ou dificultam linha de visão. Empurrar/Puxar, Derrubar (Caído = -1 dado; levantar gasta movimento) e Dividir Ataques fazem parte das táticas oficiais.

6. TESTES DE HABILIDADE (FORA DE COMBATE):
   - Fórmula oficial: 1 dado base + dados da Característica relevante (Força = Corpo a Corpo, Destreza = À Distância, Inteligência = Magia) + 1 dado extra se possuir Habilidade ou Item de Inventário relevante.
   - Dificuldades oficiais: Fácil = 4, Normal = 5, Difícil = 6 (no maior dado).
   - Habilidades oficiais:
     * Inteligência: Intuição, Conhecimento, Monstros, Percepção, Persuasão, Rastreamento.
     * Força: Atletismo.
     * Destreza: Acrobacia, Artesanato, Furtividade.

7. PERSONAGENS PRÉ-DEFINIDOS E NEUTRALIDADE DE GÊNERO:
   - Ao gerar fichas de personagens, mantenha linguagem neutra e acolhedora, sem impor nomes fixos ou gênero à criança (deixe o nome como personalizável pela criança quando apropriado).
   - Todo herói pré-definido começa com 2 Poções de Cura + itens temáticos (Corda, Comida, Ouro, Ervas).
   - Aventura sempre adequada ao público infantil, sem violência gráfica ou crueldade, incentivando criatividade e soluções pacíficas.
`;

// Chat / Assistant endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, currentContext } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Mensagens inválidas' });
    }

    const conversationHistory = messages.map((m: { role: string; content: string }) => 
      `${m.role === 'user' ? 'Mestre' : 'Assistente Hero Kids'}: ${m.content}`
    ).join('\n\n');

    let prompt = `${HERO_KIDS_SYSTEM_PROMPT}\n\n`;
    if (currentContext) {
      prompt += `CONTEXTO DA CAMPANHA HERO KIDS ATUAL:\n${JSON.stringify(currentContext, null, 2)}\n\n`;
    }
    prompt += `HISTÓRICO DA CONVERSA:\n${conversationHistory}\n\nResponda diretamente em Português do Brasil seguindo fielmente as regras oficiais do manual Hero Kids v3.1 (Build 121):`;

    const reply =
      (await generateWithRetryAndFallback(prompt, false)) ||
      'Olá Mestre! Como posso ajudar na sua aventura de Hero Kids hoje?';
    res.json({ reply });
  } catch (error: any) {
    console.error('Gemini Chat Error:', error);
    const formatted = formatAiRouteError(error, 'Erro ao comunicar com a inteligência artificial.');
    res.status(formatted.status).json({ error: formatted.message, details: formatted.details });
  }
});

// Campaign Generator endpoint (Hero Kids Modular Encounters tailored to selected heroes)
app.post('/api/generate-campaign', async (req, res) => {
  try {
    const { theme, playersCount, durationHours, preferredElements, selectedHeroes } = req.body;

    const heroesSummary = Array.isArray(selectedHeroes) && selectedHeroes.length > 0
      ? selectedHeroes.map((h: any, i: number) =>
          `${i + 1}. ${h.customName?.trim() || h.characterClass} (Classe: ${h.characterClass} | Ataque: ${h.normalAction} | Especial: ${h.specialAction?.name} | Habilidade Bônus: ${h.bonusAbility?.name} | Perícias: ${(h.skills || []).join(', ')} | Itens: ${(h.equipment || []).join(', ')})`
        ).join('\n')
      : 'Grupo equilibrado de até 4 heróis Hero Kids v3.1.';

    const count = Number(playersCount) || (Array.isArray(selectedHeroes) && selectedHeroes.length > 0 ? selectedHeroes.length : 4);

    const prompt = `
${HERO_KIDS_SYSTEM_PROMPT}

Crie uma CAMPANHA ORIGINAL DE HERO KIDS (v3.1 Build 121) GERADA DO ZERO (não copie "Porão dos Ratos"!) usando a estrutura modular oficial de encontros do sistema, dividida em 3 sessões para crianças de 8 a 12 anos.
Tema solicitado: "${theme || 'O Vale das Fadas e o Resgate do Amigo Alado'}"
Quantidade exata de crianças participantes: ${count} jogador(es)
Duração por sessão: ${durationHours || 2.5} horas
Elementos especiais desejados: "${preferredElements || 'Exploração em grade, encontros com lacaios, enigma e chefe com solução criativa'}"

HERÓIS ESCOLHIDOS PELAS CRIANÇAS (ENCAIXE CADA UM DELES NA AVENTURA!):
${heroesSummary}

REGRAS DE ESTRUTURA OFICIAL HERO KIDS (use a estrutura, com conteúdo 100% inédito):
1. Crie desafios, obstáculos, segredos, testes de habilidade e momentos onde CADA herói selecionado acima tenha protagonismo usando suas habilidades, itens (ex: Corda, Comida, Ouro, Ervas) e ações especiais.
2. Escale a quantidade de monstros estritamente para ${count} jogador(es) (ex: para ${count} heróis, cerca de ${count} a ${count + 2} Lacaios fracos, ou 1-2 Monstros Normais, ou 1 Chefão + ${count} Lacaios no clímax).
3. Em cada sessão/encontro, siga a estrutura oficial: Introdução do Encontro (texto para ler em voz alta), Características do Encontro na grade (obstáculos, cobertura, plataformas, passagens), Testes de Habilidade (1 base + Característica + 1 Habilidade/Item vs Fácil 4 / Normal 5 / Difícil 6), Monstros escalados para ${count} jogador(es), Táticas e Conclusão (com Descanso Curto).
4. Use "casas" (nunca "quadrados"). Poções de Cura restauram SAÚDE COMPLETA. Magia = até 4 casas; À Distância = até 6 casas (-1 dado se adjacente).
5. Monstros: Fraco/Lacaio (1 caixa: Nocauteado), Normal (2 caixas: Ferido, Nocauteado), Forte (3 caixas: Machucado, Ferido, Nocauteado), Chefão (4 caixas: Arranhado, Machucado, Ferido, Nocauteado).

Retorne ESTRITAMENTE um objeto JSON válido (sem tags markdown, apenas JSON puro) com a estrutura exata:
{
  "name": "Nome cativante da aventura inédita Hero Kids",
  "theme": "Tema e gênero (Hero Kids v3.1)",
  "synopsis": "Resumo da aventura em 3-4 frases encaixando o grupo de ${count} herói(s)",
  "worldContext": "Descrição do cenário inédito em Vale Brecken ou região fantástica",
  "playersGoal": "Objetivo claro dos heróis mirins",
  "villain": {
    "name": "Nome do antagonista ou criatura chefe inédita",
    "appearance": "Aparência amigável e fantástica",
    "motivation": "Motivação compreensível para crianças",
    "redemptionOrDefeat": "Como derrotar ou convencer pacificamente usando as regras oficiais do Hero Kids",
    "heroKidsStats": {
      "melee": 2,
      "ranged": 0,
      "magic": 2,
      "armor": 2,
      "healthBoxes": 4
    }
  },
  "sideQuests": ["Missão secundária encaixando habilidades do grupo", "Missão secundária 2"],
  "secrets": ["Segredo do Mestre 1", "Segredo 2"],
  "challenges": ["Teste de Habilidade oficial adaptado aos heróis escolhidos", "Desafio 2"],
  "sessions": [
    {
      "sessionNumber": 1,
      "title": "Sessão 1: Gancho & Encontro Introdutório",
      "narrativeGoal": "Objetivo da sessão",
      "openingScene": "Texto descritivo para o Mestre ler em voz alta para as crianças",
      "mainEvents": ["Introdução e gancho", "Exploração com destaque para os heróis escolhidos", "Encontro tático na grade escalado para ${count} herói(s)"],
      "keyNpcs": ["Nome do NPC e papel"],
      "locations": ["Local do mapa em grade"],
      "d6Challenges": ["Combate escalado para ${count} herói(s) (Lacaios 1 caixa: Nocauteado)", "Teste de Habilidade usando perícia/item de um dos heróis escolhidos"],
      "rewards": ["Poção de Cura (restaura saúde completa)", "Pista importante"],
      "closingHook": "Gancho de suspense para a próxima sessão",
      "timeBreakdown": "Cronograma de até 3h (abertura, exploração, pausa de lanche, clímax)",
      "hasGridCombat": true,
      "hasExploration": true,
      "encounters": [
        {
          "title": "Encontro 1: Título",
          "introReadAloud": "Texto curto para ler em voz alta",
          "mapFeatures": ["Obstáculo que dá cobertura", "Passagem ou elemento interativo para os heróis"],
          "skillTests": ["Teste adaptado ao grupo vs Dificuldade 4 ou 5"],
          "monsterScaling": "${count} herói(s): quantidade e tipo exato de monstros",
          "tactics": "Como os monstros agem e opção pacífica",
          "conclusion": "Conclusão e Descanso Curto (-1 dano)"
        }
      ]
    },
    {
      "sessionNumber": 2,
      "title": "Sessão 2: Exploração, Escolhas & Desafio Intermediário",
      "narrativeGoal": "Avançar até o local chave usando as habilidades do grupo",
      "openingScene": "Texto para ler em voz alta",
      "mainEvents": ["Escolha de caminho / enigma", "Encontro tático na grade escalado para ${count} herói(s)", "Descoberta de segredo"],
      "keyNpcs": ["Nome do NPC"],
      "locations": ["Local da grade"],
      "d6Challenges": ["Encontro com Monstro Normal (2 caixas: Ferido, Nocauteado)", "Teste de Habilidade para outro herói do grupo brilhar"],
      "rewards": ["Ervas de Cura ou Equipamento de Aventura"],
      "closingHook": "Gancho final para a Sessão 3",
      "timeBreakdown": "Cronograma de até 3h",
      "hasGridCombat": true,
      "hasExploration": true,
      "encounters": [
        {
          "title": "Encontro 2: Título",
          "introReadAloud": "Texto curto para ler em voz alta",
          "mapFeatures": ["Terreno difícil ou plataforma", "Cobertura"],
          "skillTests": ["Teste adaptado ao grupo vs Dificuldade 5"],
          "monsterScaling": "${count} herói(s): monstros escalados",
          "tactics": "Tática do encontro",
          "conclusion": "Conclusão e Descanso Curto"
        }
      ]
    },
    {
      "sessionNumber": 3,
      "title": "Sessão 3: O Grande Clímax & Resgate",
      "narrativeGoal": "Confronto ou acordo com o Chefão e celebração",
      "openingScene": "Texto dramático e acolhedor para ler em voz alta",
      "mainEvents": ["Entrada na arena final", "Encontro épico em grade escalado para ${count} herói(s)", "Celebração final"],
      "keyNpcs": ["NPCs presentes"],
      "locations": ["Arena do Chefão em grade"],
      "d6Challenges": ["Confronto com Chefão (4 caixas: Arranhado, Machucado, Ferido, Nocauteado) + lacaios para ${count} herói(s)", "Teste cooperativo de Persuasão ou habilidade final"],
      "rewards": ["Título de Heróis do Vale"],
      "closingHook": "Celebração e ideia para a próxima aventura",
      "timeBreakdown": "Cronograma de até 3h",
      "hasGridCombat": true,
      "hasExploration": true,
      "encounters": [
        {
          "title": "Encontro 3: Clímax",
          "introReadAloud": "Texto de abertura do encontro final",
          "mapFeatures": ["Elemento de arena interativo"],
          "skillTests": ["Teste cooperativo do grupo"],
          "monsterScaling": "${count} herói(s): Chefão + lacaios escalados",
          "tactics": "Táticas e solução pacífica",
          "conclusion": "Resgate, festa e encerramento"
        }
      ]
    }
  ],
  "possibleEndings": ["Final Vitorioso e Amigo", "Final Criativo"],
  "futureHooks": ["Gancho para nova aventura Hero Kids"],
  "suggestedMaps": [
    {
      "title": "Grade Tática: Nome do Encontro Principal da Aventura",
      "subtitle": "Mapa Tático Hero Kids (Movimento: 4 Casas; Ladino: 5)",
      "type": "tactical_grid",
      "description": "Descrição do mapa tático principal desta aventura inédita.",
      "gridLegend": [
        { "location": "1. Entrada dos Heróis", "description": "Área inicial com cobertura leve", "d6Rule": "Movimento: 4 casas" },
        { "location": "2. Obstáculo Central", "description": "Elemento interativo ou passagem estreita", "d6Rule": "Teste vs Normal 5" },
        { "location": "3. Zona de Encontro", "description": "Onde ficam os monstros/desafios escalados", "d6Rule": "Ataque vs Armadura" },
        { "location": "4. Objetivo / Tesouro", "description": "Local do resgate ou recompensa", "d6Rule": "Poção de Cura" }
      ]
    },
    {
      "title": "Mapa Regional: Nome do Cenário Principal",
      "subtitle": "Mapa de Exploração da Aventura",
      "type": "regional",
      "description": "Visão geral dos locais explorados nesta aventura.",
      "gridLegend": [
        { "location": "1. Ponto de Partida", "description": "Vila ou acampamento seguro", "d6Rule": "Descanso Curto" },
        { "location": "2. Trilha Principal", "description": "Caminho com pistas e exploração", "d6Rule": "Percepção vs Fácil 4" },
        { "location": "3. Local do Mistério", "description": "Área intermediária da aventura", "d6Rule": "Exploração" },
        { "location": "4. Covil / Destino Final", "description": "Onde ocorre o clímax", "d6Rule": "Encontro Final" }
      ]
    }
  ]
}
`;

    const text = await generateWithRetryAndFallback(prompt, true);
    const parsed = parseModelJson(text);
    if (!parsed || !Array.isArray(parsed.sessions) || parsed.sessions.length === 0) {
      return res.status(502).json({
        error: 'A resposta da IA veio incompleta. Por favor, tente gerar novamente.'
      });
    }
    res.json(parsed);
  } catch (error: any) {
    console.error('Campaign Generation Error:', error);
    const formatted = formatAiRouteError(error, 'Erro ao gerar campanha.');
    res.status(formatted.status).json({ error: formatted.message, details: formatted.details });
  }
});

// Character Sheet Generator endpoint (Official Hero Kids 4-Dice Rule & Neutral Identity)
app.post('/api/generate-character', async (req, res) => {
  try {
    const { species, role, childAge, personalityTrait } = req.body;

    const prompt = `
${HERO_KIDS_SYSTEM_PROMPT}

Crie um HERÓI PRÉ-DEFINIDO OFICIAL DE HERO KIDS (v3.1 Build 121) pronto para jogar, adequado a crianças de ${childAge || 10} anos.
Espécie sugerida: "${species || 'Humano(a) / Elfo(a)'}"
Classe oficial: "${role || 'Guerreiro(a), Caçador(a), Bruxo(a), Curandeiro(a), Cavaleiro(a), Ladino(a) ou Brutamonte'}"
Traço desejado: "${personalityTrait || 'Corajoso e leal aos amigos'}"

REGRAS OBRIGATÓRIAS:
1. MÉTODO DE QUATRO DADOS (p. 26): Distribua exatamente 4 dados entre melee, ranged, magic e armor, sabendo que o 1º dado em ranged ou magic custa 2 dados!
   Exemplos válidos:
   - Guerreiro(a): melee 2, ranged 0, magic 0, armor 2
   - Caçador(a)/Ladino(a): melee 0, ranged 2, magic 0, armor 1
   - Bruxo(a)/Curandeiro(a): melee 0, ranged 0, magic 2, armor 1
   - Cavaleiro(a): melee 1, ranged 0, magic 0, armor 3
   - Brutamonte: melee 3, ranged 0, magic 0, armor 1
2. NEUTRALIDADE DE GÊNERO: NÃO imponha nome próprio nem gênero fixo! Use formato neutro como "Guerreiro(a) — Ficha Pré-Definida" em "name" e deixe "customName": "" para a criança escolher e escrever o nome que quiser.
3. CAIXAS DE SAÚDE: 3 caixas (Machucado, Ferido, Nocauteado) SEM penalidade ao estar Machucado ou Ferido.
4. MOVIMENTO: 4 casas (ou 5 casas apenas se for Ladino(a) com Ágil).
5. ALCANCES: Corpo a Corpo = adjacente (+1 dado vs caído); À Distância = até 6 casas (-1 dado vs adjacente); Magia = até 4 casas.
6. INVENTÁRIO: Sempre inclua "2 Poções de Cura (Restaura saúde completa)" + itens oficiais (Corda, Comida, Ouro ou Ervas) e Habilidades oficiais da lista (Atletismo, Acrobacia, Artesanato, Furtividade, Intuição, Conhecimento, Monstros, Percepção, Persuasão, Rastreamento).

Retorne ESTRITAMENTE um JSON válido com:
{
  "name": "${role || 'Herói'} — Ficha Pré-Definida",
  "customName": "",
  "species": "${species || 'Humano(a)'}",
  "characterClass": "${role || 'Guerreiro(a)'}",
  "appearance": "Descrição visual neutra e inspiradora para a criança desenhar na ficha",
  "personality": "Personalidade neutra e acolhedora",
  "backstory": "História curta em Vale Brecken com linguagem neutra",
  "combatPools": {
    "melee": 2,
    "ranged": 0,
    "magic": 0,
    "armor": 2
  },
  "movement": 4,
  "maxHp": 3,
  "currentHp": 3,
  "normalAction": "Descrição precisa do ataque normal e alcance oficial",
  "specialAction": {
    "name": "Nome da Ação Especial Oficial",
    "description": "Como funciona nas regras oficiais de Hero Kids"
  },
  "bonusAbility": {
    "name": "Nome da Habilidade Bônus Oficial",
    "description": "Efeito passivo contínuo oficial"
  },
  "spellsOrTricks": ["Truque narrativo leve (opcional)"],
  "skills": ["Habilidade Oficial 1", "Habilidade Oficial 2"],
  "equipment": ["2 Poções de Cura (Restaura saúde completa)", "Corda", "Comida"],
  "weapons": ["Arma inicial temática"],
  "weaknessOrQuirk": "Personalidade ou fraqueza divertida sem impor gênero",
  "personalGoal": "Objetivo heroico em Vale Brecken",
  "notes": ""
}
`;

    const text = await generateWithRetryAndFallback(prompt, true);
    const parsed = parseModelJson(text);
    if (!parsed || !parsed.characterClass) {
      return res.status(502).json({ error: 'Resposta inválida ao gerar ficha de herói.' });
    }
    res.json(parsed);
  } catch (error: any) {
    console.error('Character Generation Error:', error);
    const formatted = formatAiRouteError(error, 'Erro ao gerar personagem Hero Kids. Tente novamente em instantes.');
    res.status(formatted.status).json({ error: formatted.message, details: formatted.details });
  }
});

// NPC Generator endpoint
app.post('/api/generate-npc', async (req, res) => {
  try {
    const { roleType, locationContext } = req.body;

    const prompt = `
${HERO_KIDS_SYSTEM_PROMPT}

Crie um NPC para uma aventura de Hero Kids em Vale Brecken.
Função: "${roleType || 'Comerciante de Vale Brecken, Ancião sábio ou Taverneiro'}"
Contexto: "${locationContext || 'Taverna ou praça da vila'}"

Retorne ESTRITAMENTE um JSON válido com:
{
  "name": "Nome do NPC",
  "role": "Função em Vale Brecken",
  "appearance": "Aparência visual marcante",
  "personality": "Personalidade amigável",
  "speechStyle": "Dica de como o Mestre deve atuar a voz para as crianças",
  "backstory": "História curta",
  "goal": "O que precisa da ajuda dos heróis mirins",
  "relationToPlayers": "Relação com os jovens heróis",
  "cluesAndInfo": ["Informação ou pista que revela", "Dica sobre os monstros"],
  "hiddenSecret": "Segredo curioso",
  "possibleInteractions": ["Ideia de interação ou troca (ex: teste de Persuasão)"],
  "relevantForMap": false
}
`;

    const text = await generateWithRetryAndFallback(prompt, true);
    const parsed = parseModelJson(text);
    if (!parsed || !parsed.name) {
      return res.status(502).json({ error: 'Resposta inválida ao gerar NPC.' });
    }
    res.json(parsed);
  } catch (error: any) {
    console.error('NPC Generation Error:', error);
    const formatted = formatAiRouteError(error, 'Erro ao gerar NPC. Tente novamente em instantes.');
    res.status(formatted.status).json({ error: formatted.message, details: formatted.details });
  }
});

// Creature Generator endpoint (Official Hero Kids Monster Stat Block)
app.post('/api/generate-creature', async (req, res) => {
  try {
    const { creatureType, difficulty } = req.body;

    const prompt = `
${HERO_KIDS_SYSTEM_PROMPT}

Crie um MONSTRO OU CRIATURA OFICIAL DE HERO KIDS (v3.1 Build 121) para crianças de 8 a 12 anos.
Tipo/Conceito: "${creatureType || 'Morcego das Cavernas, Aranha das Cavernas ou Golem de Pedra'}"
Categoria solicitada: "${difficulty || 'Monstro Normal (2 Caixas)'}"

REGRAS OFICIAIS HERO KIDS PARA MONSTROS (p. 15):
- Fraco / Lacaio: 1 caixa de saúde (Nocauteado), 1d6 ataque, 1d6 armadura.
- Normal: 2 caixas de saúde (Ferido, Nocauteado), 2d6 ataque, 1d6 ou 2d6 armadura, 1 ação especial.
- Forte: 3 caixas de saúde (Machucado, Ferido, Nocauteado), 2d6 ou 3d6 ataque, 2d6 armadura.
- Chefão: 4 caixas de saúde (Arranhado, Machucado, Ferido, Nocauteado), 2d6 ou 3d6 ataque, 2d6 armadura, ação especial.
- Ataque compara maior dado contra armadura do herói. Empate acerta e causa 1 dano!
- Movimento padrão: 4 casas (alcance mágico até 4 casas, à distância até 6 casas com -1d6 adjacente).
- Sempre inclua soluções pacíficas (comida, Persuasão, distração).

Retorne ESTRITAMENTE um JSON válido com:
{
  "name": "Nome da Criatura Hero Kids",
  "monsterType": "Lacaio | Monstro Normal | Monstro Forte | Chefão",
  "appearance": "Descrição visual adequada para crianças",
  "story": "Origem da criatura no vale",
  "behavior": "Comportamento tático na grade",
  "difficulty": "Fácil (Fraco / Lacaio 1 Caixa) | Média (Normal 2 Caixas) | Forte (3 Caixas) | Desafiadora (Chefão 4 Caixas)",
  "hp": 2,
  "movement": 4,
  "combatPools": {
    "melee": 2,
    "ranged": 0,
    "magic": 0,
    "armor": 1
  },
  "normalAttack": "Mordida Rápida (Corpo a Corpo 2d6 contra alvo adjacente)",
  "specialAction": "Ataque Especial da Criatura (se houver)",
  "bonusAbility": "Habilidade passiva (se houver)",
  "weakness": "Ponto fraco lúdico ou tático",
  "peacefulSolutions": [
    "Como resolver pacificamente sem combate (ex: oferecer comida da mochila)",
    "Outra alternativa criativa com Teste de Habilidade"
  ],
  "rewards": ["Poção de Cura ou Moedas de Ouro"]
}
`;

    const text = await generateWithRetryAndFallback(prompt, true);
    const parsed = parseModelJson(text);
    if (!parsed || !parsed.name) {
      return res.status(502).json({ error: 'Resposta inválida ao gerar monstro.' });
    }
    res.json(parsed);
  } catch (error: any) {
    console.error('Creature Generation Error:', error);
    const formatted = formatAiRouteError(error, 'Erro ao gerar monstro Hero Kids. Tente novamente em instantes.');
    res.status(formatted.status).json({ error: formatted.message, details: formatted.details });
  }
});

// Quick Improv / Modo Mestre Helper (Hero Kids v3.1 Build 121 rules)
app.post('/api/improvise', async (req, res) => {
  try {
    const { actionType, situation } = req.body;

    const prompt = `
${HERO_KIDS_SYSTEM_PROMPT}

MODO MESTRE AO VIVO (HERO KIDS v3.1) - RESPOSTA ULTRA RÁPIDA:
O Mestre está na mesa presencial com as crianças AGORA!
Solicitação: "${actionType}"
Situação: "${situation}"

Lembrete estrito das regras oficiais v3.1:
- Combate: Atacante rola dados de combate vs Armadura. O MAIOR DADO individual vence; empate acerta e causa 1 dano.
- Caixas de saúde dos heróis: Machucado (1º dano) e Ferido (2º dano) NÃO têm penalidade! O 3º dano marca Nocauteado.
- Penalidade de -1 dado ocorre APENAS quando Caído (Derrubado) ou fazendo Ataque à Distância contra alvo adjacente. (+1 dado Corpo a Corpo contra alvo Caído).
- Alcances: Corpo a Corpo = adjacente; À Distância = até 6 casas; Magia = até 4 casas.
- Poção de Cura = restaura SAÚDE COMPLETA (remove todos os danos). Toque de Cura / Descanso Curto = remove 1 dano.
- Teste de Habilidade: 1 dado base + Característica relevante + 1 dado se tiver Habilidade ou Item relevante, contra Fácil (4), Normal (5) ou Difícil (6).
- Se sugerir algo fora do manual, indique claramente como "(Sugestão narrativa / Regra da casa)".
`;

    const reply = await generateWithRetryAndFallback(prompt, false);
    res.json({ result: reply || 'O herói rola seus dados e compara o maior dado contra a armadura!' });
  } catch (error: any) {
    console.error('Improv Error:', error);
    const formatted = formatAiRouteError(error, 'Erro na improvisação. Tente novamente em instantes.');
    res.status(formatted.status).json({ error: formatted.message, details: formatted.details });
  }
});

const CUSTOM_ELEMENTS_FILE = path.resolve(__dirname, 'src', 'data', 'customSvgElements.json');

async function loadCustomSvgCatalog(): Promise<CustomSvgElementDef[]> {
  try {
    const raw = await fs.readFile(CUSTOM_ELEMENTS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function persistCustomSvgElements(incoming: CustomSvgElementDef[]): Promise<CustomSvgElementDef[]> {
  const existing = await loadCustomSvgCatalog();
  if (!Array.isArray(incoming) || incoming.length === 0) return existing;

  const byKey = new Map<string, CustomSvgElementDef>();
  for (const item of existing) {
    if (typeof item?.key === 'string' && item.key.trim()) {
      byKey.set(item.key.toLowerCase().trim(), item);
    }
  }

  let changed = false;
  for (const item of incoming) {
    const rawKey = typeof item?.key === 'string' ? item.key.trim() : '';
    const rawMarkup = typeof item?.svgMarkup === 'string' ? item.svgMarkup : '';
    const rawLabel = typeof item?.label === 'string' ? item.label : rawKey;
    if (!rawKey || !rawMarkup || isForbiddenDragonText(rawKey + ' ' + rawLabel)) continue;
    const cleanMarkup = sanitizeSvgFragment(rawMarkup);
    if (!cleanMarkup) continue;
    const normKey = rawKey.toLowerCase();
    if (!byKey.has(normKey)) {
      byKey.set(normKey, {
        id: item.id || `svg-elem-${Math.random().toString(36).substring(2, 9)}`,
        key: normKey,
        label: rawLabel,
        category: item.category || 'special',
        aliases: Array.isArray(item.aliases) ? item.aliases.map((a) => String(a || '')) : [],
        svgMarkup: cleanMarkup,
        defaultRadius: typeof item.defaultRadius === 'number' ? item.defaultRadius : 24,
        createdAt: item.createdAt || new Date().toISOString()
      });
      changed = true;
    }
  }

  const merged = Array.from(byKey.values());
  if (changed) {
    try {
      await fs.writeFile(CUSTOM_ELEMENTS_FILE, JSON.stringify(merged, null, 2), 'utf8');
    } catch (err) {
      console.warn('Could not persist customSvgElements.json:', err);
    }
  }
  return merged;
}

// Map Generator endpoint (Hero Kids Description-Driven Cartographic SVG)
app.post('/api/generate-map', async (req, res) => {
  try {
    const { mapTitle, mapType, environment, campaignId, campaignName } = req.body;
    const normalizedType = mapType === 'regional' ? 'regional' : 'tactical_grid';
    const existingCustomCatalog = await loadCustomSvgCatalog();
    const customKeysList = existingCustomCatalog.map((c) => `${c.key} (${c.label})`).join(', ');

    const detailsPrompt = `
${HERO_KIDS_SYSTEM_PROMPT}

Você é um Cartógrafo Digital 2D Ortogonal (90°) para Hero Kids.
Sua tarefa é converter fielmente a descrição abaixo em um BLUEPRINT CARTOGRÁFICO COMPLETO para desenho em SVG 1600x900:
Título: "${mapTitle || 'Novo Local de Aventura'}"
Tipo: "${normalizedType}"
Descrição / Ambiente Solicitado: "${environment || 'Masmorra ou Floresta Mágica'}"

REGRAS OBRIGATÓRIAS DE CARTOGRAFIA:
1. A descrição comanda o mapa! Todo elemento físico citado na descrição (regiões, túneis, passagens, rios, lagos, casas, tavernas, estábulos, mercados, carroças, árvores, rochas, cristais, fissuras, poças, estalactites, marcas de garras, marcas de calor, solo mineralizado, fragmentos brilhantes) DEVE estar presente no blueprint nas regiões corretas.
2. NÃO insira elementos desconexos apenas para preencher espaço. A quantidade deve seguir o que a descrição sugere.
3. NÃO substitua um elemento inédito por outro genérico. Se houver algum elemento inédito fora do catálogo base, crie um item em "customSvgElements" com "svgMarkup" vetorial top-down válido relativo ao ponto (0,0) (usando apenas path/polygon/rect/circle/ellipse/line, sem script/image).
4. Se algum elemento pedido na descrição for genuinamente ambíguo para desenhar, NÃO interrompa o mapa: liste-o em "pendingElements" com uma sugestão visual clara para validação posterior do Mestre.
5. RESTRIÇÃO NARRATIVA ABSOLUTA: Se a descrição proibir alguma criatura (ex.: dragão, sombra ou silhueta de dragão), NUNCA inclua essa criatura no blueprint nem nos elementos.

CATÁLOGO BASE DISPONÍVEL (use estes keys sempre que compatível):
- Terreno: mineralized_soil, gravel_patch, dirt_patch, moss, sand_patch, mud_patch, snow_drift, grass_patch
- Vegetação: ancient_tree, pine_tree, tree_broadleaf, tree_small, bush, sparse_vegetation, flowers, mushroom_cluster, exposed_roots, fallen_log, garden
- Construções: tavern, stable, shop_market, market_stall, tower, house_large, house_medium, house_small, shed, ruins, bridge
- Formações Naturais: rock_large, rock_medium, pebbles, stone_fragments, rock_column, stalactite_topdown, fissure, puddle, fountain, mountain_ridge, rock_ring
- Objetos: barrel_group, crate_group, wagon, campfire, brazier, treasure_chest, table_benches, fence_line
- Especiais: crystal_cluster, crystal_small, crystal_embedded, bright_fragments, mineral_vein_gold, claw_marks, heat_scorch, heated_stones, footprints, special_relic_focus
${customKeysList ? `- Elementos Persistidos na Biblioteca: ${customKeysList}` : ''}

Retorne ESTRITAMENTE um JSON válido com:
{
  "title": "${mapTitle || 'Novo Mapa Hero Kids'}",
  "subtitle": "${normalizedType === 'tactical_grid' ? 'Mapa Tático Hero Kids (Grade 16×9 · Mov: 4 Casas)' : 'Cartografia Top-Down Regional · 1600×900'}",
  "type": "${normalizedType}",
  "description": "Resumo fiel da geografia e atmosfera do mapa sem incluir criaturas proibidas.",
  "blueprint": {
    "layoutKind": "cave | forest | city | village | castle | river | ice",
    "atmosphere": "descrição curta da iluminação/clima",
    "regions": [
      {
        "id": "reg-1",
        "name": "Nome exato da região",
        "zone": "west | northwest | north | northeast | center | southwest | south | southeast | east",
        "shape": "irregular_chamber | corridor_hub | entrance_funnel | clearing | plaza | district",
        "floorType": "rock | mineralized | dirt_gravel | grass | cobble | sand | snow",
        "keepCenterClear": true,
        "elements": [
          { "type": "crystal_cluster", "count": 2, "placement": "wall | edge | interior | around_center | center | exterior", "color": "blue | violet | gold | emerald" }
        ]
      }
    ],
    "connections": [
      {
        "fromRegionId": "reg-1",
        "toRegionId": "reg-2",
        "kind": "tunnel | narrow_passage | trail | street | road | bridge",
        "features": [{ "type": "claw_marks", "count": 3, "placement": "wall" }]
      }
    ],
    "waterBodies": [
      { "regionId": "reg-4", "kind": "lake | river | pond | puddle | fountain", "hasBridge": false, "narrowPassageSide": "south" }
    ],
    "customSvgElements": []
  },
  "pendingElements": [],
  "gridLegend": [
    { "location": "1. Região 1", "description": "Descrição complementar do local já desenhado", "d6Rule": "Teste ou regra Hero Kids" }
  ]
}
`;

    let parsedDetails: any = null;
    try {
      const detailsText = await generateWithRetryAndFallback(detailsPrompt, true);
      parsedDetails = parseModelJson(detailsText);
    } catch (aiErr: any) {
      console.warn('AI blueprint unavailable, using local description-driven cartography:', aiErr?.message || aiErr);
    }

    const { blueprint, pendingElements, biome, hasWater, hasBridge, zones, ...cleanMapDetails } =
      parsedDetails && typeof parsedDetails === 'object' ? parsedDetails : {};

    const resolvedTitle =
      (typeof cleanMapDetails.title === 'string' && cleanMapDetails.title.trim()) ||
      String(mapTitle || 'Novo Mapa Hero Kids');
    const resolvedSubtitle =
      (typeof cleanMapDetails.subtitle === 'string' && cleanMapDetails.subtitle.trim()) ||
      (normalizedType === 'tactical_grid'
        ? 'Mapa Tático Hero Kids (Grade 16×9 · Mov: 4 Casas)'
        : 'Cartografia Top-Down Regional · 1600×900');
    const resolvedDescription =
      (typeof cleanMapDetails.description === 'string' && cleanMapDetails.description.trim()) ||
      String(environment || 'Cenário cartográfico Hero Kids gerado a partir da descrição.');
    const resolvedLegend =
      Array.isArray(cleanMapDetails.gridLegend) && cleanMapDetails.gridLegend.length > 0
        ? cleanMapDetails.gridLegend
        : [
            { location: '1. Ponto de Chegada', description: 'Entrada principal e arredores seguros', d6Rule: 'Percepção vs Fácil 4' },
            { location: '2. Área Central', description: 'Coração do cenário com elementos interativos', d6Rule: 'Teste de Habilidade' },
            { location: '3. Obstáculo / Travessia', description: 'Passagem, cobertura ou desafio de terreno', d6Rule: 'Atletismo vs Normal 5' },
            { location: '4. Objetivo da Cena', description: 'Local de encontro, pista ou tesouro', d6Rule: 'Encontro Hero Kids' }
          ];

    const customElementsFromAi: CustomSvgElementDef[] = Array.isArray(blueprint?.customSvgElements)
      ? blueprint.customSvgElements
      : [];
    const updatedCatalog = await persistCustomSvgElements(customElementsFromAi);

    const normalizedPending = Array.isArray(pendingElements)
      ? pendingElements
          .filter((p: any) => p && (p.name || p.rawName) && !isForbiddenDragonText(String(p.name || p.rawName)))
          .map((p: any, idx: number) => ({
            id: p.id || `pend-${Date.now()}-${idx}`,
            name: String(p.name || p.rawName),
            proposedDescription: String(p.proposedDescription || p.description || 'Elemento personalizado visto de cima (90°).'),
            category: p.category ? String(p.category) : 'special',
            status: 'pending' as const
          }))
      : [];

    const imageUrl = generateHeroKidsMapSvgDataUrl({
      title: resolvedTitle,
      mapType: normalizedType,
      biome: blueprint?.layoutKind || biome || environment || mapTitle,
      environment: String(environment || ''),
      hasWater: Boolean(hasWater),
      hasBridge: Boolean(hasBridge),
      zones: Array.isArray(zones) ? zones : undefined,
      legendTitles: resolvedLegend.map((item: any) => String(item?.location || '')),
      blueprint,
      customCatalog: updatedCatalog
    });

    res.json({
      id: 'map-' + Math.random().toString(36).substring(2, 9),
      imageUrl,
      title: resolvedTitle,
      subtitle: resolvedSubtitle,
      description: resolvedDescription,
      gridLegend: resolvedLegend,
      type: normalizedType,
      ...(normalizedPending.length > 0 ? { pendingElements: normalizedPending } : {}),
      ...(campaignId ? { campaignId } : {}),
      ...(campaignName ? { campaignName } : {}),
      createdAt: new Date().toISOString()
    });
  } catch (error: any) {
    console.error('Map Generation Error:', error);
    const formatted = formatAiRouteError(error, 'Erro ao gerar mapa.');
    res.status(formatted.status).json({ error: formatted.message, details: formatted.details });
  }
});

// Validate and persist an ambiguous map element into the reusable SVG catalog (non-blocking)
app.post('/api/map-elements/validate', async (req, res) => {
  try {
    const { elementName, proposedDescription, category } = req.body;
    if (!elementName || isForbiddenDragonText(elementName + ' ' + (proposedDescription || ''))) {
      return res.status(400).json({ error: 'Elemento inválido para o catálogo cartográfico.' });
    }

    const prompt = `
Crie um componente SVG vetorial 2D ortogonal (visão superior 90°), centralizado em (0,0) e cabendo dentro de -35..35 em X e Y, para representar:
Elemento: "${elementName}"
Descrição validada pelo Mestre: "${proposedDescription || elementName}"
Categoria: "${category || 'special'}"

Regras:
- Retorne ESTRITAMENTE um JSON válido com:
{
  "key": "slug_em_minusculas_sem_espacos",
  "label": "${elementName}",
  "category": "${category || 'special'}",
  "aliases": ["${String(elementName).toLowerCase()}"],
  "svgMarkup": "<g>...</g>"
}
- Use apenas primitivas SVG seguras (<g>, <path>, <polygon>, <rect>, <circle>, <ellipse>, <line>). Nunca use <script>, <image> ou <foreignObject>.
`;

    const raw = await generateWithRetryAndFallback(prompt, true);
    const parsed = parseModelJson<CustomSvgElementDef>(raw);
    const saved = await persistCustomSvgElements([parsed]);
    res.json({ ok: true, element: parsed, catalogCount: saved.length });
  } catch (error: any) {
    console.error('Element Validation Error:', error);
    const formatted = formatAiRouteError(error, 'Não foi possível salvar o elemento na biblioteca.');
    res.status(formatted.status).json({ error: formatted.message, details: formatted.details });
  }
});

// Vite Middleware or Static Production Serving
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.resolve(__dirname, 'dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
  });
} else {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: {
      middlewareMode: true,
      hmr: false,
      ws: false,
      watch: null,
    },
    appType: 'spa',
  });
  app.get('/@vite/client', async (req, res, next) => {
    try {
      const result = await vite.transformRequest('/@vite/client');
      if (!result) return next();
      const code = result.code
        .replaceAll('await wsTransport.connect(handlers);', 'return; /* HMR WebSocket disabled */')
        .replace('transport.connect(createHMRHandler(handleMessage));', '/* HMR WebSocket disabled */');
      res.setHeader('Content-Type', 'application/javascript');
      res.setHeader('Cache-Control', 'no-cache');
      res.send(code);
    } catch {
      next();
    }
  });
  app.use(vite.middlewares);
}

app.listen(port, () => {
  console.log(`Hero Kids Mestre Backend rodando na porta ${port}`);
});
