import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useOrders } from '../../context/OrderContext';
import { 
  Bot, 
  User, 
  Send, 
  Sparkles, 
  RefreshCw, 
  ThumbsUp, 
  ThumbsDown, 
  HelpCircle, 
  Package, 
  Receipt, 
  RotateCcw, 
  CreditCard, 
  MessageSquare, 
  PhoneCall, 
  AlertCircle,
  CheckCircle2,
  Trash2,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
  isFallback?: boolean;
  feedback?: 'like' | 'dislike' | null;
}

export const AISupportChat: React.FC = () => {
  const { user } = useAuth();
  const { orders } = useOrders();

  const userOrders = orders.filter(o => o.cliente_id === user?.id || !o.cliente_id);
  const totalTaxRefund = Math.round(userOrders.reduce((sum, o) => sum + o.total, 0) * 0.03);

  const initialGreeting: ChatMessage = {
    id: 'msg-welcome',
    sender: 'bot',
    text: `Olá ${user?.nome ? user.nome.split(' ')[0] : 'Cliente'}! 👋\n\n` +
      `Sou o **ZUNGA AI**, o seu assistente inteligente 24/7. Posso ajudá-lo com o estado das suas encomendas, dúvidas sobre o reembolso do IVA (AGT), devoluções ou pagamentos.\n\n` +
      `Como posso ser útil hoje?`,
    timestamp: new Date().toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' })
  };

  const [messages, setMessages] = useState<ChatMessage[]>([initialGreeting]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInputText('');
    setIsLoading(true);

    try {
      // User context to enrich Gemini prompt
      const userContext = {
        userName: user?.nome || 'Cliente',
        ordersCount: userOrders.length,
        recentOrders: userOrders.slice(0, 3).map(o => `${o.numero} (${o.status} - ${o.total.toLocaleString('pt-AO')} Kz)`).join(', '),
        taxRefund: `${totalTaxRefund.toLocaleString('pt-AO')} Kz`
      };

      const response = await fetch('/api/support-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: messages.slice(-6), // Send last 6 messages for conversation context
          userContext
        })
      });

      const data = await response.json();

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: data.reply || 'Desculpe, ocorreu uma falha de comunicação. Por favor tente de novo.',
        timestamp: new Date().toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' }),
        isFallback: data.isFallback
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      console.error('Falha ao enviar mensagem para suporte IA', error);
      const errorMsg: ChatMessage = {
        id: `bot-err-${Date.now()}`,
        sender: 'bot',
        text: 'Desculpe, o serviço de IA está temporariamente indisponível. Para assistência imediata, contacte a equipa humana pelo WhatsApp +244 923 000 000.',
        timestamp: new Date().toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFeedback = (msgId: string, type: 'like' | 'dislike') => {
    setMessages(prev => prev.map(m => m.id === msgId ? { ...m, feedback: type } : m));
  };

  const handleClearHistory = () => {
    setMessages([initialGreeting]);
  };

  // Helper to render bold text and line breaks smoothly
  const renderFormattedText = (text: string) => {
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      // Simple bold parsing **text**
      const parts = line.split(/(\*\*.*?\*\*)/g);
      return (
        <p key={idx} className={line.trim().startsWith('•') || line.trim().startsWith('1.') ? 'pl-2 py-0.5' : 'py-0.5'}>
          {parts.map((part, i) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return <strong key={i} className="font-black text-slate-900 dark:text-white">{part.slice(2, -2)}</strong>;
            }
            return part;
          })}
        </p>
      );
    });
  };

  return (
    <div className={`rounded-3xl border transition-all overflow-hidden bg-white dark:bg-[#1E293B] border-slate-200 dark:border-slate-800 shadow-xl flex flex-col ${
      isExpanded ? 'h-[750px]' : 'h-[580px]'
    }`}>
      {/* Header Bar */}
      <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="p-2.5 rounded-2xl bg-[#FF6B00] text-white shadow-lg shadow-[#FF6B00]/30">
              <Bot className="w-5 h-5" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-slate-900 rounded-full animate-pulse" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-black text-sm text-white">ZUNGA AI Support</h3>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold border border-emerald-500/30 flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Gemini 2.5
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Atendimento Inteligente 24 horas por dia</p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white transition-all"
            title={isExpanded ? 'Restaurar Tamanho' : 'Expandir Chat'}
          >
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <button
            onClick={handleClearHistory}
            className="p-2 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white transition-all"
            title="Limpar Conversa"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Quick Action Suggestion Chips Bar */}
      <div className="p-3 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 overflow-x-auto flex items-center gap-2 text-xs shrink-0 no-scrollbar">
        <button
          onClick={() => handleSendMessage('Onde está a minha encomenda?')}
          className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-[#FF6B00] hover:text-white text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-bold transition-all shrink-0 flex items-center gap-1.5 shadow-sm"
        >
          <Package className="w-3.5 h-3.5 text-[#FF6B00]" />
          <span>Status de Encomenda</span>
        </button>

        <button
          onClick={() => handleSendMessage('Como funciona o reembolso de IVA e NIF?')}
          className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-[#FF6B00] hover:text-white text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-bold transition-all shrink-0 flex items-center gap-1.5 shadow-sm"
        >
          <Receipt className="w-3.5 h-3.5 text-emerald-500" />
          <span>Reembolso IVA (14%)</span>
        </button>

        <button
          onClick={() => handleSendMessage('Como pedir devolução ou reembolso?')}
          className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-[#FF6B00] hover:text-white text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-bold transition-all shrink-0 flex items-center gap-1.5 shadow-sm"
        >
          <RotateCcw className="w-3.5 h-3.5 text-amber-500" />
          <span>Devolução & Troca</span>
        </button>

        <button
          onClick={() => handleSendMessage('Quais os métodos de pagamento aceites?')}
          className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-[#FF6B00] hover:text-white text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-bold transition-all shrink-0 flex items-center gap-1.5 shadow-sm"
        >
          <CreditCard className="w-3.5 h-3.5 text-blue-500" />
          <span>Pagamentos</span>
        </button>
      </div>

      {/* Messages Stream Area */}
      <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 text-xs">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
          >
            {/* Avatar */}
            <div className={`p-2 rounded-2xl shrink-0 ${
              msg.sender === 'user' 
                ? 'bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/20' 
                : 'bg-slate-900 text-white dark:bg-slate-800 border border-slate-700'
            }`}>
              {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4 text-[#FF6B00]" />}
            </div>

            {/* Bubble */}
            <div className={`max-w-[85%] sm:max-w-[75%] space-y-1.5 ${
              msg.sender === 'user' ? 'items-end text-right' : 'items-start text-left'
            }`}>
              <div className={`p-4 rounded-3xl text-xs leading-relaxed shadow-sm ${
                msg.sender === 'user'
                  ? 'bg-[#FF6B00] text-white rounded-tr-none'
                  : 'bg-slate-100 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700 rounded-tl-none'
              }`}>
                {renderFormattedText(msg.text)}
              </div>

              {/* Timestamp & Feedback Actions */}
              <div className={`flex items-center gap-2 text-[10px] text-slate-400 ${
                msg.sender === 'user' ? 'justify-end' : 'justify-start'
              }`}>
                <span>{msg.timestamp}</span>

                {msg.sender === 'bot' && (
                  <div className="flex items-center gap-1 ml-2 border-l border-slate-200 dark:border-slate-700 pl-2">
                    <button
                      onClick={() => handleFeedback(msg.id, 'like')}
                      className={`hover:text-emerald-500 transition-all ${msg.feedback === 'like' ? 'text-emerald-500 font-bold' : ''}`}
                    >
                      <ThumbsUp className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => handleFeedback(msg.id, 'dislike')}
                      className={`hover:text-red-500 transition-all ${msg.feedback === 'dislike' ? 'text-red-500 font-bold' : ''}`}
                    >
                      <ThumbsDown className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* Loading Typing Indicator */}
        {isLoading && (
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-2xl bg-slate-900 text-white dark:bg-slate-800 border border-slate-700">
              <Bot className="w-4 h-4 text-[#FF6B00]" />
            </div>
            <div className="p-3.5 rounded-3xl rounded-tl-none bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center gap-2 border border-slate-200 dark:border-slate-700">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#FF6B00]" />
              <span className="font-bold">O ZUNGA AI está a analisar...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Active Orders Context Bar (If orders exist) */}
      {userOrders.length > 0 && (
        <div className="px-4 py-2 bg-slate-50 dark:bg-slate-900/40 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px]">
          <span className="text-slate-500 font-bold flex items-center gap-1">
            <Package className="w-3.5 h-3.5 text-[#FF6B00]" />
            Sua última encomenda: <strong className="text-slate-900 dark:text-white font-mono">{userOrders[0].numero}</strong>
          </span>
          <button
            onClick={() => handleSendMessage(`Qual é o estado detalhado da minha encomenda ${userOrders[0].numero}?`)}
            className="text-[#FF6B00] font-bold hover:underline"
          >
            Consultar Este Pedido
          </button>
        </div>
      )}

      {/* Input Form Bar */}
      <div className="p-3 sm:p-4 bg-white dark:bg-[#1E293B] border-t border-slate-200 dark:border-slate-800 shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Escreva a sua dúvida (ex: Como solicitar reembolso de IVA?)..."
            className="flex-1 px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold focus:ring-2 focus:ring-[#FF6B00]/30 outline-none text-slate-900 dark:text-white"
          />

          <button
            type="submit"
            disabled={!inputText.trim() || isLoading}
            className="p-3 rounded-2xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold transition-all shadow-lg shadow-[#FF6B00]/20 disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
