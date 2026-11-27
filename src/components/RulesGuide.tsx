import React from 'react';
import {
  BookOpen,
  Dice6,
  ShieldCheck,
  Heart,
  Sparkles,
  AlertCircle,
  Footprints,
  Compass
} from 'lucide-react';
import { FUN_MAGIC_ITEMS } from '../data/defaultCampaign';

export const RulesGuide: React.FC = () => {
  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Banner */}
      <div className="relative rounded-3xl overflow-hidden border border-amber-900/40 shadow-2xl bg-slate-950 flex flex-col md:flex-row items-center">
        <div className="w-full md:w-1/3 h-64 md:h-80 relative">
          <img
            src="/src/assets/images/d6_dice_tome_1794265432199.jpg"
            alt="Grimório de Regras Oficiais Hero Kids"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-transparent to-slate-950" />
        </div>

        <div className="p-6 sm:p-8 flex-1 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
            <Dice6 className="w-4 h-4" />
            <span>Hero Kids – Jogo de RPG de Fantasia · Versão Oficial 3.1 (Build 121)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-amber-100 font-display">
            Manual do Mestre & Regras Oficiais Hero Kids
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
            Baseado diretamente no manual oficial de Justin Halliday (v3.1 Build 121). Sem somas complicadas: compara-se o maior dado d6 individual, o movimento usa casas na grade e os heróis levam dois golpes sem penalidade antes de serem nocauteados.
          </p>
        </div>
      </div>

      {/* Guia de Equivalências Físicas sem Telas (Requisito do Modelo Híbrido) */}
      <div className="bg-slate-900/90 border-2 border-emerald-500/30 rounded-3xl p-6 sm:p-8 shadow-xl space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
            🎲
          </div>
          <div>
            <h2 className="text-lg font-bold text-emerald-300 font-display">
              Execução Presencial: Como Jogar Hero Kids 100% Sem Telas
            </h2>
            <p className="text-xs text-slate-400">
              Nenhuma tecnologia é necessária durante a partida. O Mestre e as crianças precisam apenas de:
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs pt-1">
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
            <strong className="text-amber-400 block">1. Dados D6 Físicos</strong>
            <span className="text-slate-300">
              Cada pessoa rola sua reserva de dados d6. Não se somam os valores: olha-se apenas o <strong>MAIOR DADO</strong> tirado!
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
            <strong className="text-rose-400 block">2. As 3 Caixas de Saúde</strong>
            <span className="text-slate-300">
              Marque com lápis: <strong>Machucado</strong> → <strong>Ferido</strong> → <strong>Nocauteado</strong>. Dois golpes não causam penalidade; o 3º nocauteia!
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
            <strong className="text-purple-400 block">3. Poções de Cura Oficiais</strong>
            <span className="text-slate-300">
              Cada herói começa com 2 Poções. Beber ou dar a um aliado adjacente restaura a <strong>saúde completa</strong> (remove todos os danos)!
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
            <strong className="text-blue-400 block">4. Mapa com Grade de Casas</strong>
            <span className="text-slate-300">
              Movimento padrão de <strong>4 casas</strong> por turno (5 casas para o Ladino com a habilidade Ágil).
            </span>
          </div>
        </div>
      </div>

      {/* Core Rules Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* 1. Como Funciona o Ataque vs Armadura */}
        <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
            <Dice6 className="w-5 h-5" />
            <h3>Combate: Ataque vs Armadura</h3>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            O atacante rola seu conjunto de ataque (Corpo a Corpo, À Distância ou Magia) e o defensor rola sua Armadura. Compara-se apenas o maior dado de cada lado.
          </p>

          <div className="space-y-2 text-xs">
            <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-900/40 text-emerald-200">
              <strong>Atacante Maior ou Igual: ACERTOU!</strong>
              <p className="text-[11px] mt-0.5 opacity-90">
                Se o maior dado do atacante for <strong>maior ou igual</strong> ao maior dado da Armadura, o golpe acerta e causa <strong>1 de dano</strong> (salvo Ação Especial). Empate favorece o atacante!
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-300">
              <strong>Defensor Tirou Maior: BLOQUEOU!</strong>
              <p className="text-[11px] mt-0.5 opacity-90">
                A armadura ou esquiva evitou o golpe. Nenhum dano é marcado.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-amber-950/20 border border-amber-900/40 text-amber-200">
              <strong>Modificadores Oficiais (p. 24 e 29):</strong>
              <ul className="text-[11px] mt-1 space-y-0.5 list-disc pl-4">
                <li><strong>Alvo Caído:</strong> +1 dado em ataques Corpo a Corpo contra ele.</li>
                <li><strong>Personagem Caído:</strong> sofre -1 dado em ataques e defesa até levantar.</li>
                <li><strong>À Distância Adjacente:</strong> sofre -1 dado contra inimigo ao lado.</li>
              </ul>
            </div>
          </div>
        </div>

        {/* 2. Os 4 Conjuntos de Dados & Alcances */}
        <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
            <Sparkles className="w-5 h-5" />
            <h3>Características & Alcances Oficiais</h3>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Criados pelo <strong>Método de Quatro Dados</strong> (p. 26): o 1º dado em À Distância ou Magia custa 2 dados em vez de 1.
          </p>

          <div className="space-y-2 text-xs">
            <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
              <strong className="text-amber-300 block">CORPO A CORPO (Força) — Adjacente</strong>
              <span className="text-slate-400 text-[11px]">
                Ataca inimigos em casas adjacentes (inclusive diagonais). Ganha +1 dado contra alvos caídos.
              </span>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
              <strong className="text-emerald-300 block">À DISTÂNCIA (Destreza) — Até 6 Casas</strong>
              <span className="text-slate-400 text-[11px]">
                Precisa de linha de visão livre até 6 casas. Sofre <strong>-1 dado</strong> se o alvo estiver adjacente.
              </span>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
              <strong className="text-purple-300 block">MAGIA (Inteligência) — Até 4 Casas</strong>
              <span className="text-slate-400 text-[11px]">
                Feitiços de ataque e raios mágicos alcançam até <strong>4 casas</strong> em linha de visão livre.
              </span>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
              <strong className="text-blue-300 block">ARMADURA (Defesa) — Passiva</strong>
              <span className="text-slate-400 text-[11px]">
                Dados rolados sempre que o personagem for alvo de qualquer ataque.
              </span>
            </div>
          </div>
        </div>

        {/* 3. Saúde, Nocaute e Cura */}
        <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
            <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
            <h3>Caixas de Saúde & Cura</h3>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Heróis têm 3 caixas e <strong>podem levar 2 golpes sem penalidade</strong>; o 3º golpe os nocauteia (p. 11, 16 e 31):
          </p>

          <div className="space-y-2 text-xs">
            <div className="p-2 rounded-lg bg-emerald-950/30 border border-emerald-900/40 text-emerald-200">
              <strong>1º Dano — Machucado:</strong> Sem penalidade! Age normalmente.
            </div>
            <div className="p-2 rounded-lg bg-amber-950/30 border border-amber-900/40 text-amber-200">
              <strong>2º Dano — Ferido:</strong> Sem penalidade! Cuidado, o próximo nocauteia.
            </div>
            <div className="p-2 rounded-lg bg-rose-950/30 border border-rose-900/40 text-rose-200">
              <strong>3º Dano — Nocauteado:</strong> Não pode agir até receber Poção de Cura, Toque de Cura ou Descanso!
            </div>
            <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 text-[11px] space-y-1">
              <div><strong className="text-rose-300">Poção de Cura:</strong> Restaura <strong>saúde completa</strong> (remove todos os danos).</div>
              <div><strong className="text-emerald-300">Toque de Cura / Descanso Curto:</strong> Remove <strong>1 dano</strong> por vez.</div>
            </div>
          </div>
        </div>
      </div>

      {/* Monstros + Testes de Habilidade */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Monstros */}
        <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-6 space-y-3 text-xs">
          <h3 className="text-base font-bold text-amber-200 font-display flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-rose-400" />
            Caixas de Saúde dos Monstros (Manual p. 15)
          </h3>
          <p className="text-slate-400">
            Diferente dos heróis (3 caixas), os monstros possuem de 1 a 4 caixas conforme sua força:
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <strong className="text-emerald-300 block">Fraco / Lacaio (1 Caixa)</strong>
              <span className="text-slate-400">[Nocauteado] — Sai com 1 acerto.</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <strong className="text-amber-300 block">Normal (2 Caixas)</strong>
              <span className="text-slate-400">[Ferido] → [Nocauteado]</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <strong className="text-orange-300 block">Forte (3 Caixas)</strong>
              <span className="text-slate-400">[Machucado] → [Ferido] → [Nocauteado]</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <strong className="text-rose-300 block">Chefão (4 Caixas)</strong>
              <span className="text-slate-400">[Arranhado] → [Machucado] → [Ferido] → [Nocauteado]</span>
            </div>
          </div>
        </div>

        {/* Testes de Habilidade Oficiais */}
        <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-6 space-y-3 text-xs">
          <h3 className="text-base font-bold text-amber-200 font-display flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-400" />
            Testes de Habilidade Fora de Combate (p. 13, 19–20)
          </h3>
          <div className="p-3 rounded-xl bg-blue-950/30 border border-blue-500/30 text-blue-200 font-semibold">
            Fórmula Oficial: 1 dado base + Dados da Característica relevante (Força / Destreza / Inteligência) + 1 dado se tiver Habilidade ou Item de Inventário relevante.
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="px-2.5 py-1 rounded bg-emerald-950/50 border border-emerald-500/30 text-emerald-300 font-bold">
              Fácil = 4 no maior dado
            </span>
            <span className="px-2.5 py-1 rounded bg-amber-950/50 border border-amber-500/30 text-amber-300 font-bold">
              Normal = 5 no maior dado
            </span>
            <span className="px-2.5 py-1 rounded bg-rose-950/50 border border-rose-500/30 text-rose-300 font-bold">
              Difícil = 6 no maior dado
            </span>
          </div>
          <div className="text-[11px] text-slate-300 space-y-1 pt-1">
            <div><strong className="text-amber-300">Força (Corpo a Corpo):</strong> Atletismo</div>
            <div><strong className="text-emerald-300">Destreza (À Distância):</strong> Acrobacia, Artesanato, Furtividade</div>
            <div><strong className="text-purple-300">Inteligência (Magia):</strong> Intuição, Conhecimento, Monstros, Percepção, Persuasão, Rastreamento</div>
          </div>
        </div>
      </div>

      {/* Regras Táticas & Filosofia */}
      <div className="bg-slate-900/95 border-2 border-amber-500/30 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
          <ShieldCheck className="w-6 h-6 text-amber-400" />
          <div>
            <h2 className="text-xl font-bold text-amber-100 font-display">
              Táticas na Grade & Filosofia Hero Kids
            </h2>
            <p className="text-xs text-slate-400">
              Regras de posicionamento do manual v3.1 e condução acolhedora para crianças de 4 a 12 anos.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-300 leading-relaxed">
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <strong className="text-amber-300 text-sm block mb-1 flex items-center gap-1.5">
                <Footprints className="w-4 h-4" /> Movimento, Cobertura & Terreno Difícil
              </strong>
              <p>
                Heróis andam <strong>4 casas</strong> por turno (Ladinos com <em>Ágil</em> andam <strong>5 casas</strong> e ignoram obstáculos, inimigos e aliados). Terreno difícil custa 2 casas de movimento. Obstáculos bloqueiam linha de visão ou oferecem Cobertura contra ataques à distância/mágicos.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <strong className="text-amber-300 text-sm block mb-1 flex items-center gap-1.5">
                <Compass className="w-4 h-4" /> Manobras Táticas Oficiais
              </strong>
              <p>
                Personagens podem usar ações para <strong>Empurrar/Puxar</strong> inimigos na grade, <strong>Derrubar</strong> (deixando Caído com -1 dado; levantar consome movimento) ou <strong>Dividir Ataques</strong> quando sua habilidade especial permitir múltiplos alvos.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <strong className="text-amber-300 text-sm block mb-1">Sem Eliminação de Jogadores</strong>
              <p>
                Em Hero Kids nenhum herói morre! Quando a 3ª caixa (<strong>Nocauteado</strong>) é marcada, o herói cai desmaiado até que um aliado adjacente dê uma <strong>Poção de Cura</strong> (recupera tudo), use <strong>Toque de Cura</strong> (remove 1 dano) ou o grupo faça um descanso após o encontro.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <strong className="text-amber-300 text-sm block mb-1">Soluções Criativas e Pacíficas</strong>
              <p>
                Incentive que as crianças usem Habilidades (Persuasão, Intuição, Furtividade) e Itens (Comida, Corda, Ouro) para resolver encontros sem lutar sempre que tiverem boas ideias!
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Catalogue of Items (Distinguishing Official vs House Rules) */}
      <div className="bg-slate-900/95 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-4">
        <h3 className="text-lg font-bold text-amber-100 font-display flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-400" />
          Itens Oficiais Hero Kids vs Sugestões (Regra da Casa)
        </h3>
        <p className="text-xs text-slate-400">
          O manual oficial diferencia claramente os itens básicos do jogo de sugestões opcionais que o Mestre pode adicionar:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          {FUN_MAGIC_ITEMS.map((item, idx) => {
            const isHouseRule = item.name.toLowerCase().includes('regra da casa');
            return (
              <div
                key={idx}
                className={`p-4 rounded-xl bg-slate-950 border space-y-2 text-xs ${
                  isHouseRule ? 'border-slate-700/80' : 'border-amber-500/30'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="font-bold text-amber-300 text-sm">{item.name}</div>
                </div>
                <p className="text-slate-400">{item.description}</p>
                <div className="p-2 rounded bg-amber-950/20 border border-amber-900/30 text-amber-200">
                  <strong>Efeito:</strong> {item.effect}
                </div>
                <div
                  className={`text-[11px] font-mono ${
                    isHouseRule ? 'text-slate-400' : 'text-emerald-400'
                  }`}
                >
                  {item.d6Rule}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
