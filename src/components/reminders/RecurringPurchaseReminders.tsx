import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useOrders } from '../../context/OrderContext';
import { useCart } from '../../context/CartContext';
import { 
  Repeat, 
  Clock, 
  Bell, 
  Plus, 
  CheckCircle2, 
  AlertCircle, 
  ShoppingCart, 
  Trash2, 
  PauseCircle, 
  PlayCircle, 
  Sparkles, 
  Coffee, 
  PackageCheck, 
  Calendar, 
  Tag, 
  Search, 
  RefreshCw,
  Zap,
  Layers,
  ArrowRight
} from 'lucide-react';

export interface RecurringReminder {
  id: string;
  produtoNome: string;
  categoria: string;
  imagemUrl: string;
  precoKz: number;
  intervaloDias: number;
  ultimoPedidoData: string;
  proximaData: string;
  diasRestantes: number;
  ativo: boolean;
  canalAlerta: 'push' | 'email' | 'ambos';
  autoAdicionarCarrinho: boolean;
}

const DEFAULT_REMINDERS: RecurringReminder[] = [
  {
    id: 'rem-1',
    produtoNome: 'Café de Angola Genuíno Ginga (500g)',
    categoria: 'Alimentação & Bebidas',
    imagemUrl: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=200&auto=format&fit=crop&q=80',
    precoKz: 4500,
    intervaloDias: 15,
    ultimoPedidoData: '2026-07-20',
    proximaData: '2026-08-04',
    diasRestantes: 1,
    ativo: true,
    canalAlerta: 'ambos',
    autoAdicionarCarrinho: true,
  },
  {
    id: 'rem-2',
    produtoNome: 'Resma de Papel A4 Chamex 80g (500 Folhas)',
    categoria: 'Escritório & Papelaria',
    imagemUrl: 'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=200&auto=format&fit=crop&q=80',
    precoKz: 6200,
    intervaloDias: 30,
    ultimoPedidoData: '2026-07-10',
    proximaData: '2026-08-09',
    diasRestantes: 6,
    ativo: true,
    canalAlerta: 'push',
    autoAdicionarCarrinho: false,
  },
  {
    id: 'rem-3',
    produtoNome: 'Detergente Líquido e Amaciador Concentrado (5L)',
    categoria: 'Higiene & Limpeza',
    imagemUrl: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=200&auto=format&fit=crop&q=80',
    precoKz: 8900,
    intervaloDias: 45,
    ultimoPedidoData: '2026-06-15',
    proximaData: '2026-07-30',
    diasRestantes: -4, // atrasado / reposição urgente
    ativo: true,
    canalAlerta: 'email',
    autoAdicionarCarrinho: true,
  }
];

export const RecurringPurchaseReminders: React.FC = () => {
  const { user, addToast } = useAuth();
  const { orders } = useOrders();
  const { addToCart } = useCart();

  const storageKey = user ? `zunga_reminders_${user.id}` : 'zunga_reminders_guest';

  const [reminders, setReminders] = useState<RecurringReminder[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading reminders', e);
    }
    return DEFAULT_REMINDERS;
  });

  const [showAddModal, setShowAddModal] = useState(false);
  const [newNome, setNewNome] = useState('');
  const [newCategoria, setNewCategoria] = useState('Consumíveis Gerais');
  const [newPreco, setNewPreco] = useState('5000');
  const [newIntervalo, setNewIntervalo] = useState('30');
  const [newCanal, setNewCanal] = useState<'push' | 'email' | 'ambos'>('ambos');
  const [newAutoCart, setNewAutoCart] = useState(true);

  const saveToStorage = (updated: RecurringReminder[]) => {
    setReminders(updated);
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch (e) {
      console.error('Error saving reminders', e);
    }
  };

  const handleToggleActive = (id: string) => {
    const updated = reminders.map(r => r.id === id ? { ...r, ativo: !r.ativo } : r);
    saveToStorage(updated);
    addToast('info', 'Estado do Lembrete Alterado', 'O seu alerta de compra recorrente foi atualizado.');
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Deseja eliminar este lembrete de compra recorrente?')) {
      const updated = reminders.filter(r => r.id !== id);
      saveToStorage(updated);
      addToast('info', 'Lembrete Removido', 'O alerta foi eliminado com sucesso.');
    }
  };

  const handleQuickReorder = (reminder: RecurringReminder) => {
    addToCart({
      id: `prod-rem-${Date.now()}`,
      nome: reminder.produtoNome,
      preco: reminder.precoKz,
      imagem: reminder.imagemUrl,
      loja_id: 'loja-zunga-oficial',
      loja_nome: 'ZUNGA Consumíveis Directo',
      quantidade: 1,
      estoque: 100,
      categoria: reminder.categoria
    });

    addToast('success', 'Produto Adicionado ao Carrinho!', `${reminder.produtoNome} foi adicionado para compra imediata.`);
  };

  const handleCreateReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNome.trim()) {
      addToast('error', 'Nome Obrigatório', 'Introduza o nome do produto consumível.');
      return;
    }

    const intervalDays = parseInt(newIntervalo) || 30;
    const today = new Date();
    const nextDateObj = new Date(today.getTime() + intervalDays * 24 * 60 * 60 * 1000);

    const newRem: RecurringReminder = {
      id: `rem-${Date.now()}`,
      produtoNome: newNome,
      categoria: newCategoria,
      imagemUrl: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=200&auto=format&fit=crop&q=80',
      precoKz: parseFloat(newPreco) || 3500,
      intervaloDias: intervalDays,
      ultimoPedidoData: today.toISOString().split('T')[0],
      proximaData: nextDateObj.toISOString().split('T')[0],
      diasRestantes: intervalDays,
      ativo: true,
      canalAlerta: newCanal,
      autoAdicionarCarrinho: newAutoCart
    };

    const updated = [newRem, ...reminders];
    saveToStorage(updated);
    setShowAddModal(false);
    setNewNome('');
    addToast('success', 'Lembrete Criado!', `Iremos alertá-lo a cada ${intervalDays} dias para repor ${newNome}.`);
  };

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-amber-950/40 to-slate-900 text-white p-6 sm:p-8 rounded-3xl border border-amber-900/40 shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-3 max-w-xl z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30">
            <Repeat className="w-3.5 h-3.5" />
            <span>Gestor Inteligente de Reposição & Consumíveis</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-white">
            Lembretes de Compra Recorrente
          </h2>

          <p className="text-xs text-slate-300 leading-relaxed">
            Nunca mais fique sem café, papel de escritório, produtos de limpeza ou itens essenciais. O ZUNGA calcula o seu ritmo de consumo e avisa-o no momento exato de recomprar!
          </p>
        </div>

        <div className="z-10 shrink-0">
          <button
            onClick={() => setShowAddModal(true)}
            className="px-5 py-3 rounded-2xl font-bold text-xs bg-[#FF6B00] hover:bg-[#e05e00] text-white shadow-lg shadow-[#FF6B00]/30 transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Criar Novo Lembrete</span>
          </button>
        </div>
      </div>

      {/* Reminders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reminders.map((rem) => {
          const isOverdue = rem.diasRestantes <= 0;
          const isUrgent = rem.diasRestantes >= 0 && rem.diasRestantes <= 3;

          return (
            <div
              key={rem.id}
              className={`p-6 rounded-3xl border transition-all flex flex-col justify-between bg-white dark:bg-[#1E293B] shadow-md relative ${
                !rem.ativo
                  ? 'opacity-60 border-slate-200 dark:border-slate-800'
                  : isOverdue
                  ? 'border-red-500/50 ring-2 ring-red-500/20'
                  : isUrgent
                  ? 'border-amber-500/50 ring-2 ring-amber-500/20'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
              }`}
            >
              <div className="space-y-4">
                {/* Header Badge Status */}
                <div className="flex items-center justify-between gap-2">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 ${
                    !rem.ativo
                      ? 'bg-slate-100 text-slate-500 dark:bg-slate-800'
                      : isOverdue
                      ? 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20'
                      : isUrgent
                      ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                      : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                  }`}>
                    <Clock className="w-3 h-3" />
                    {!rem.ativo
                      ? 'Pausado'
                      : isOverdue
                      ? 'Reposição Necessária!'
                      : isUrgent
                      ? `Recomprar em ${rem.diasRestantes} dias`
                      : `Faltam ${rem.diasRestantes} dias`}
                  </span>

                  {/* Actions */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleToggleActive(rem.id)}
                      className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 transition-all"
                      title={rem.ativo ? 'Pausar Lembrete' : 'Ativar Lembrete'}
                    >
                      {rem.ativo ? <PauseCircle className="w-4 h-4 text-amber-500" /> : <PlayCircle className="w-4 h-4 text-emerald-500" />}
                    </button>
                    <button
                      onClick={() => handleDelete(rem.id)}
                      className="p-1.5 rounded-xl hover:bg-red-500/10 text-slate-400 hover:text-red-500 transition-all"
                      title="Eliminar Lembrete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Item Details */}
                <div className="flex items-start gap-3">
                  <img
                    src={rem.imagemUrl}
                    alt={rem.produtoNome}
                    className="w-16 h-16 rounded-2xl object-cover bg-slate-100 shrink-0 border border-slate-200 dark:border-slate-700"
                  />
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase text-slate-400">{rem.categoria}</span>
                    <h3 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-2 leading-snug">
                      {rem.produtoNome}
                    </h3>
                    <div className="font-black text-sm text-[#FF6B00]">
                      {rem.precoKz.toLocaleString('pt-AO')} Kz
                    </div>
                  </div>
                </div>

                {/* Interval Info Meta */}
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 text-[11px] space-y-1.5">
                  <div className="flex items-center justify-between text-slate-500">
                    <span>Frequência:</span>
                    <strong className="text-slate-900 dark:text-white font-semibold">A cada {rem.intervaloDias} dias</strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-500">
                    <span>Próximo Alerta:</span>
                    <strong className="text-slate-900 dark:text-white font-mono">{rem.proximaData}</strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-500">
                    <span>Aviso via:</span>
                    <span className="capitalize font-bold text-slate-700 dark:text-slate-300">{rem.canalAlerta}</span>
                  </div>
                </div>
              </div>

              {/* Bottom Reorder Action */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 mt-4">
                <button
                  onClick={() => handleQuickReorder(rem)}
                  className="w-full py-2.5 rounded-2xl font-bold text-xs bg-[#FF6B00] hover:bg-[#e05e00] text-white shadow-md shadow-[#FF6B00]/20 transition-all flex items-center justify-center gap-2"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Recomprar com 1-Clique</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Custom Reminder Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Repeat className="w-5 h-5 text-[#FF6B00]" />
                <span>Novo Lembrete de Recompra</span>
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateReminder} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Nome do Produto Consumível
                </label>
                <input
                  type="text"
                  required
                  value={newNome}
                  onChange={(e) => setNewNome(e.target.value)}
                  placeholder="Ex: Café Ginga 500g, Papel A4, Água Mineral..."
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Categoria</label>
                  <select
                    value={newCategoria}
                    onChange={(e) => setNewCategoria(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold"
                  >
                    <option value="Alimentação & Bebidas">Alimentação & Bebidas</option>
                    <option value="Escritório & Papelaria">Escritório & Papelaria</option>
                    <option value="Higiene & Limpeza">Higiene & Limpeza</option>
                    <option value="Bebé & Criança">Bebé & Criança</option>
                    <option value="Consumíveis Gerais">Consumíveis Gerais</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Preço Médio (Kz)</label>
                  <input
                    type="number"
                    value={newPreco}
                    onChange={(e) => setNewPreco(e.target.value)}
                    placeholder="4500"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Intervalo de Reposição (em Dias)
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {['7', '15', '30', '60'].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setNewIntervalo(d)}
                      className={`py-2 rounded-xl font-bold border transition-all ${
                        newIntervalo === d
                          ? 'bg-[#FF6B00] text-white border-[#FF6B00]'
                          : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600'
                      }`}
                    >
                      {d} dias
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Canal de Alerta</label>
                <select
                  value={newCanal}
                  onChange={(e) => setNewCanal(e.target.value as any)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold"
                >
                  <option value="ambos">Notificação Push + Email</option>
                  <option value="push">Apenas Notificação Push</option>
                  <option value="email">Apenas Email</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold text-slate-600 dark:text-slate-300"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#FF6B00] text-white font-bold shadow-md shadow-[#FF6B00]/20"
                >
                  Criar Lembrete
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
