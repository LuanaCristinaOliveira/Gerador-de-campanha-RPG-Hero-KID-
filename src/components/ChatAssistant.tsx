import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, Send, Bot, User, Trash2, Copy, Check, Compass, 
  Dice6, Users, MapPin, Calendar, Flame, FileText, RefreshCw
} from 'lucide-react';
import { Campaign } from '../types/rpg';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  time: string;
}

interface ChatAssistantProps {
  currentCampaign: Campaign;
  onNavigateToTab?: (tab: string) => void;
}

export const ChatAssistant: React.FC<ChatAssistantProps> = ({
  currentCampaign,
  onNavigateToTab
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome-1',
      role: 'assistant',
      content: `Olá, Mestre! Sou seu **Assistente Pessoal de RPG de Mesa para Crianças de 8 a 12 anos**.

Estou pronto para ajudar você a planejar campanhas épicas, criar heróis e monstros, mapas com grade e atuar ao vivo durante suas sessões presenciais com o **Sistema Oficial Hero Kids de Justin Halliday**.

Você pode me perguntar qualquer coisa ou usar nossos comandos oficiais:
- 🗺️ **NOVA CAMPANHA**
- 🧙 **CRIAR PERSONAGEM**
- 🧭 **CRIAR MAPA**
- 👤 **CRIAR NPC**
- ⏳ **PREPARAR SESSÃO**
- 🎲 **MODO MESTRE**
- 📜 **RESUMO DA CAMPANHA**

Como posso ajudar sua mesa hoje?`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [inputPrompt, setInputPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputPrompt).trim();
    if (!text || isLoading) return;

    const userMessage: Message = {
      id: Math.random().toString(36).substring(2, 9),
      role: 'user',
      content: text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInputPrompt('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map(m => ({ role: m.role, content: m.content })),
          currentContext: {
            campaignName: currentCampaign.name,
            theme: currentCampaign.theme,
            goal: currentCampaign.playersGoal,
            villain: currentCampaign.villain.name,
          }
        })
      });

      const data = await response.json();
      if (!response.ok || data?.error) {
        throw new Error(data?.error || 'Falha na resposta da IA');
      }
      const assistantMessage: Message = {
        id: Math.random().toString(36).substring(2, 9),
        role: 'assistant',
        content: data.reply || 'Aqui está a sua resposta para a mesa de RPG!',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (err: any) {
      const errorMessage: Message = {
        id: Math.random().toString(36).substring(2, 9),
        role: 'assistant',
        content: err?.message || `Mestre, tive uma pequena falha de conexão com a inteligência artificial. Vamos tentar novamente em alguns segundos?`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const quickCommands = [
    { label: 'NOVA CAMPANHA', icon: Compass },
    { label: 'CRIAR PERSONAGEM', icon: Users },
    { label: 'CRIAR MAPA', icon: MapPin },
    { label: 'CRIAR NPC', icon: Bot },
    { label: 'PREPARAR SESSÃO', icon: Calendar },
    { label: 'MODO MESTRE', icon: Flame },
    { label: 'RESUMO DA CAMPANHA', icon: FileText },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-4 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-800 gap-2">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
            <Sparkles className="w-4 h-4" />
            <span>Inteligência Artificial Especialista em Hero Kids</span>
          </div>
          <h1 className="text-2xl font-extrabold text-amber-100 font-display">
            Assistente Pessoal do Mestre
          </h1>
        </div>

        <button
          onClick={() => setMessages(messages.slice(0, 1))}
          className="text-xs text-slate-500 hover:text-slate-300 flex items-center gap-1.5 self-start sm:self-center"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Limpar Conversa</span>
        </button>
      </div>

      {/* Quick Command Buttons Bar */}
      <div className="flex flex-wrap items-center gap-2 p-3 bg-slate-900/90 border border-slate-800 rounded-2xl">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1">
          Comandos Rápidos:
        </span>
        {quickCommands.map((cmd) => {
          const Icon = cmd.icon;
          return (
            <button
              key={cmd.label}
              onClick={() => handleSendMessage(cmd.label)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-semibold border border-amber-500/20 transition-all cursor-pointer hover:border-amber-400"
            >
              <Icon className="w-3.5 h-3.5 text-amber-400" />
              <span>{cmd.label}</span>
            </button>
          );
        })}
      </div>

      {/* Chat Messages Log */}
      <div className="bg-slate-900/95 border border-amber-950/40 rounded-3xl p-4 sm:p-6 shadow-2xl min-h-[460px] max-h-[620px] overflow-y-auto space-y-4 flex flex-col">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 max-w-3xl ${
              msg.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
            }`}
          >
            {/* Avatar */}
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
              msg.role === 'user' 
                ? 'bg-amber-500 text-amber-950' 
                : 'bg-gradient-to-br from-amber-600 to-amber-800 text-amber-100 shadow-md'
            }`}>
              {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            {/* Content Bubble */}
            <div className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed space-y-2 relative group ${
              msg.role === 'user'
                ? 'bg-amber-500 text-amber-950 font-medium rounded-tr-none'
                : 'bg-slate-950 border border-slate-800 text-slate-200 rounded-tl-none shadow-lg'
            }`}>
              <div className="flex items-center justify-between gap-4 text-[10px] opacity-70 mb-1 border-b border-black/10 pb-1">
                <span>{msg.role === 'user' ? 'Você (Mestre)' : 'Assistente de RPG'}</span>
                <span>{msg.time}</span>
              </div>

              <div className="whitespace-pre-wrap font-sans">
                {msg.content}
              </div>

              {msg.role === 'assistant' && (
                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => copyToClipboard(msg.content, msg.id)}
                    className="text-[11px] text-slate-400 hover:text-amber-300 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Copiar texto"
                  >
                    {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === msg.id ? 'Copiado!' : 'Copiar'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-3 text-xs text-amber-300 bg-slate-950 p-3 rounded-2xl border border-slate-800 w-fit">
            <RefreshCw className="w-4 h-4 animate-spin text-amber-400" />
            <span>Consultando sabedoria dos mestres e dados D6...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-2xl p-2 shadow-xl focus-within:border-amber-400">
        <input
          type="text"
          placeholder="Peça uma aventura, NPC, complicação divertida ou digite 'NOVA CAMPANHA'..."
          value={inputPrompt}
          onChange={(e) => setInputPrompt(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          className="flex-1 bg-transparent px-3 py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none"
        />
        <button
          onClick={() => handleSendMessage()}
          disabled={!inputPrompt.trim() || isLoading}
          className="p-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-amber-950 rounded-xl font-bold transition-all disabled:opacity-50 cursor-pointer shadow-md"
          title="Enviar Mensagem"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
