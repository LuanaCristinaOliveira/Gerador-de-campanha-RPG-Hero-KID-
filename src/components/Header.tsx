import React from 'react';
import { Sparkles, Dice6, Map, Users, BookOpen, MessageSquare, Play, Shield } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  openDiceModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab, openDiceModal }) => {
  return (
    <header className="sticky top-0 z-40 bg-[#0e131f]/95 backdrop-blur-md border-b border-amber-950/40 text-slate-100 px-4 lg:px-8 py-3 transition-colors no-print">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-8">
        
        {/* Zone 1: Single text element wordmark */}
        <div 
          onClick={() => setActiveTab('campaign')} 
          className="cursor-pointer flex items-center gap-2.5 whitespace-nowrap shrink-0 group"
        >
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center shadow-md shadow-amber-900/30 group-hover:scale-105 transition-transform">
            <Dice6 className="w-5 h-5 text-amber-950" />
          </div>
          <span className="text-xl font-bold tracking-tight text-amber-100 font-display">
            Hero Kids
          </span>
        </div>

        {/* Zone 2: clean concise single-line nav links */}
        <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-slate-300">
          <button
            onClick={() => setActiveTab('campaign')}
            className={`whitespace-nowrap shrink-0 transition-colors py-1 hover:text-amber-300 ${
              activeTab === 'campaign' ? 'text-amber-400 font-semibold border-b-2 border-amber-400' : ''
            }`}
          >
            Campanhas
          </button>

          <button
            onClick={() => setActiveTab('characters')}
            className={`whitespace-nowrap shrink-0 transition-colors py-1 hover:text-amber-300 ${
              activeTab === 'characters' ? 'text-amber-400 font-semibold border-b-2 border-amber-400' : ''
            }`}
          >
            Fichas
          </button>

          <button
            onClick={() => setActiveTab('map')}
            className={`whitespace-nowrap shrink-0 transition-colors py-1 hover:text-amber-300 ${
              activeTab === 'map' ? 'text-amber-400 font-semibold border-b-2 border-amber-400' : ''
            }`}
          >
            Mapas
          </button>

          <button
            onClick={() => setActiveTab('npcs')}
            className={`whitespace-nowrap shrink-0 transition-colors py-1 hover:text-amber-300 ${
              activeTab === 'npcs' ? 'text-amber-400 font-semibold border-b-2 border-amber-400' : ''
            }`}
          >
            NPCs & Monstros
          </button>

          <button
            onClick={() => setActiveTab('kit')}
            className={`whitespace-nowrap shrink-0 transition-colors py-1 hover:text-amber-300 font-semibold flex items-center gap-1.5 ${
              activeTab === 'kit' ? 'text-amber-300 border-b-2 border-amber-400' : 'text-amber-400/90'
            }`}
            title="Kit Completo para Jogar na Mesa Física Presencial"
          >
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            Imprimir Aventura
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`whitespace-nowrap shrink-0 transition-colors py-1 hover:text-amber-300 ${
              activeTab === 'history' ? 'text-amber-400 font-semibold border-b-2 border-amber-400' : ''
            }`}
          >
            Histórico & Progresso
          </button>

          <button
            onClick={() => setActiveTab('rules')}
            className={`whitespace-nowrap shrink-0 transition-colors py-1 hover:text-amber-300 ${
              activeTab === 'rules' ? 'text-amber-400 font-semibold border-b-2 border-amber-400' : ''
            }`}
          >
            Regras Hero Kids
          </button>

          <button
            onClick={() => setActiveTab('chat')}
            className={`whitespace-nowrap shrink-0 transition-colors py-1 hover:text-amber-300 flex items-center gap-1.5 ${
              activeTab === 'chat' ? 'text-amber-400 font-semibold border-b-2 border-amber-400' : ''
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Assistente IA
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={openDiceModal}
            className="flex items-center gap-2 px-3 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-amber-200 border border-amber-500/20 rounded-lg transition-colors whitespace-nowrap shrink-0"
            title="Rolar Dados D6"
          >
            <Dice6 className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">Rolar D6</span>
          </button>

          <button
            onClick={() => setActiveTab('live-dm')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap shrink-0 shadow-sm ${
              activeTab === 'live-dm'
                ? 'bg-amber-400 text-amber-950 ring-2 ring-amber-300'
                : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-amber-950 hover:shadow-amber-900/30'
            }`}
          >
            <Play className="w-3.5 h-3.5 fill-amber-950" />
            <span>Modo Mestre Ao Vivo</span>
          </button>
        </div>

      </div>

      {/* Mobile nav row */}
      <div className="lg:hidden flex items-center justify-around pt-3 border-t border-slate-800 mt-2 text-xs text-slate-300 overflow-x-auto gap-2">
        <button 
          onClick={() => setActiveTab('campaign')}
          className={`py-1 px-2 whitespace-nowrap ${activeTab === 'campaign' ? 'text-amber-400 font-semibold' : ''}`}
        >
          Campanhas
        </button>
        <button 
          onClick={() => setActiveTab('characters')}
          className={`py-1 px-2 whitespace-nowrap ${activeTab === 'characters' ? 'text-amber-400 font-semibold' : ''}`}
        >
          Fichas
        </button>
        <button 
          onClick={() => setActiveTab('kit')}
          className={`py-1 px-2 whitespace-nowrap font-bold text-amber-300 ${activeTab === 'kit' ? 'underline' : ''}`}
        >
          Imprimir Aventura
        </button>
        <button 
          onClick={() => setActiveTab('history')}
          className={`py-1 px-2 whitespace-nowrap ${activeTab === 'history' ? 'text-amber-400 font-semibold' : ''}`}
        >
          Histórico
        </button>
        <button 
          onClick={() => setActiveTab('map')}
          className={`py-1 px-2 whitespace-nowrap ${activeTab === 'map' ? 'text-amber-400 font-semibold' : ''}`}
        >
          Mapas
        </button>
        <button 
          onClick={() => setActiveTab('npcs')}
          className={`py-1 px-2 whitespace-nowrap ${activeTab === 'npcs' ? 'text-amber-400 font-semibold' : ''}`}
        >
          NPCs
        </button>
        <button 
          onClick={() => setActiveTab('rules')}
          className={`py-1 px-2 whitespace-nowrap ${activeTab === 'rules' ? 'text-amber-400 font-semibold' : ''}`}
        >
          Regras
        </button>
        <button 
          onClick={() => setActiveTab('chat')}
          className={`py-1 px-2 whitespace-nowrap ${activeTab === 'chat' ? 'text-amber-400 font-semibold' : ''}`}
        >
          IA
        </button>
      </div>
    </header>
  );
};
