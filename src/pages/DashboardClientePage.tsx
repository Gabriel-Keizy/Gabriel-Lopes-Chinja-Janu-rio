import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useOrders } from '../context/OrderContext';
import { useCart } from '../context/CartContext';
import { Order, OrderFilterOptions } from '../types/order';
import { OrderDetailModal } from '../components/orders/OrderDetailModal';
import { OrderFilterBar } from '../components/orders/OrderFilterBar';
import { RecommendedProducts } from '../components/recommendations/RecommendedProducts';
import { WishlistSection } from '../components/wishlist/WishlistSection';
import { ClientNotificationCenter } from '../components/notifications/ClientNotificationCenter';
import { PaymentMethodsManager } from '../components/payments/PaymentMethodsManager';
import { UserLoyaltySection } from '../components/loyalty/UserLoyaltySection';
import { TaxRefundSection } from '../components/tax/TaxRefundSection';
import { OfflineCacheBanner } from '../components/offline/OfflineCacheBanner';
import { AISupportChat } from '../components/support/AISupportChat';
import { RecurringPurchaseReminders } from '../components/reminders/RecurringPurchaseReminders';
import { ShoppingBag, Heart, Package, Star, ShoppingCart, CheckCircle, Eye, Printer, Truck, Clock, Sparkles, Bell, CreditCard, Award, Crown, WifiOff, HardDrive, Receipt, ShieldCheck, Bot, Repeat } from 'lucide-react';
import { motion } from 'motion/react';

interface Props {
  onNavigate: (path: string) => void;
}

export const DashboardClientePage: React.FC<Props> = ({ onNavigate }) => {
  const { user, addToast } = useAuth();
  const { getFilteredOrders, generateInvoicePDF, unreadNotificationCount } = useOrders();
  const { favorites, savedForLater } = useCart();
  const [activeTab, setActiveTab] = useState<'pedidos' | 'lembretes' | 'suporte_ia' | 'recompensas_fiscais' | 'fidelizacao' | 'notificacoes' | 'pagamentos' | 'recomendados' | 'favoritos' | 'avaliacoes'>('pedidos');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const [filterOptions, setFilterOptions] = useState<OrderFilterOptions>({
    estado: 'TODOS',
    searchQuery: '',
  });

  const clientOrders = getFilteredOrders(filterOptions);
  const wishlistCount = favorites.length + savedForLater.length;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Offline Cache Status Banner (IndexedDB & SW) */}
      <OfflineCacheBanner />

      {/* Welcome Hero */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white p-8 rounded-3xl border border-slate-800 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
      >
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF6B00]/20 text-[#FF6B00] text-xs font-bold uppercase tracking-wider">
            <ShoppingBag className="w-3.5 h-3.5" /> Painel do Cliente
          </div>
          <h1 className="text-3xl font-black">
            Olá, {user?.nome.split(' ')[0] || 'Cliente'}! 👋
          </h1>
          <p className="text-xs text-slate-300 max-w-xl">
            Acompanhe o estado em tempo real das suas encomendas, descarregue faturas PDF e rastreie o percurso de entrega na plataforma ZUNGA.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab('fidelizacao')}
            className="bg-[#FF6B00]/20 hover:bg-[#FF6B00]/30 border border-[#FF6B00]/40 px-4 py-3 rounded-2xl text-center transition-all cursor-pointer group"
          >
            <div className="flex items-center gap-1.5 justify-center text-[#FF6B00] font-black text-xs">
              <Award className="w-4 h-4 group-hover:scale-110 transition-transform" />
              <span>Nível ZUNGA</span>
            </div>
            <div className="text-[10px] uppercase font-bold text-amber-400 mt-0.5">Clube VIP</div>
          </button>

          <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-2xl text-center">
            <div className="text-xl font-black text-[#FF6B00]">{clientOrders.length}</div>
            <div className="text-[10px] uppercase font-bold text-slate-300">Encomendas</div>
          </div>
          <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-2xl text-center">
            <div className="text-xl font-black text-emerald-400">{wishlistCount}</div>
            <div className="text-[10px] uppercase font-bold text-slate-300">Lista Desejos</div>
          </div>
        </div>
      </motion.div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('pedidos')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'pedidos'
              ? 'bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Package className="w-4 h-4" />
          Minhas Encomendas ({clientOrders.length})
        </button>

        <button
          onClick={() => setActiveTab('lembretes')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'lembretes'
              ? 'bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Repeat className="w-4 h-4 text-amber-400" />
          <span>Compras Recorrentes</span>
        </button>

        <button
          onClick={() => setActiveTab('suporte_ia')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'suporte_ia'
              ? 'bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Bot className="w-4 h-4 text-amber-400" />
          <span>Suporte IA 24/7</span>
        </button>

        <button
          onClick={() => setActiveTab('recompensas_fiscais')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'recompensas_fiscais'
              ? 'bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Receipt className="w-4 h-4 text-emerald-400" />
          <span>Recompensas Fiscais & IVA</span>
        </button>

        <button
          onClick={() => setActiveTab('fidelizacao')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'fidelizacao'
              ? 'bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Award className="w-4 h-4 text-amber-400" />
          <span>Clube Fidelização & Medalhas</span>
        </button>

        <button
          onClick={() => setActiveTab('notificacoes')}
          className={`relative flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'notificacoes'
              ? 'bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Bell className="w-4 h-4" />
          <span>Notificações & Alertas</span>
          {unreadNotificationCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-red-500 text-white text-[10px] font-black animate-pulse">
              {unreadNotificationCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('pagamentos')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'pagamentos'
              ? 'bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <CreditCard className="w-4 h-4 text-[#FF6B00]" />
          <span>Métodos de Pagamento</span>
        </button>

        <button
          onClick={() => setActiveTab('recomendados')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'recomendados'
              ? 'bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          Recomendados para Si
        </button>

        <button
          onClick={() => setActiveTab('favoritos')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'favoritos'
              ? 'bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Heart className="w-4 h-4 text-red-400 fill-current" />
          Lista de Desejos ({wishlistCount})
        </button>

        <button
          onClick={() => setActiveTab('avaliacoes')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'avaliacoes'
              ? 'bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Star className="w-4 h-4" />
          Avaliações
        </button>
      </div>

      {/* Tab 1: Pedidos */}
      {activeTab === 'pedidos' && (
        <div className="space-y-4">
          
          <OrderFilterBar
            filterOptions={filterOptions}
            onFilterChange={setFilterOptions}
            totalCount={clientOrders.length}
          />

          <div className="space-y-3">
            {clientOrders.length === 0 ? (
              <div className="p-12 text-center bg-white dark:bg-[#1E293B] rounded-3xl border border-slate-200 dark:border-slate-800 space-y-2">
                <Package className="w-10 h-10 mx-auto text-slate-300" />
                <h3 className="font-bold text-sm text-slate-800 dark:text-white">Nenhuma encomenda encontrada</h3>
                <p className="text-xs text-slate-500">
                  Ainda não efetuou compras com estes filtros. Visite a loja e faça o seu primeiro pedido!
                </p>
                <button
                  onClick={() => onNavigate('/')}
                  className="mt-2 px-5 py-2 rounded-xl bg-[#FF6B00] text-white font-bold text-xs"
                >
                  Explorar Produtos
                </button>
              </div>
            ) : (
              clientOrders.map((order) => {
                const isDelivered = order.estado === 'ENTREGUE';
                const isCancelled = order.estado === 'CANCELADO';
                const isRefunded = order.estado === 'REEMBOLSADO';

                return (
                  <div
                    key={order.id}
                    className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1E293B] shadow-sm hover:border-[#FF6B00]/40 transition-all space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800 text-xs">
                      <div>
                        <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white text-base font-mono">
                          <span>{order.numero}</span>
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            isDelivered ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' :
                            isCancelled || isRefunded ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300' :
                            'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          }`}>
                            {order.estado.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <div className="text-slate-500 dark:text-slate-400 mt-1">
                          Lojas: <strong className="text-slate-700 dark:text-slate-300">{order.sub_encomendas.map(s => s.store_name).join(', ')}</strong>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#FF6B00]" />
                          Data: {new Date(order.created_at).toLocaleDateString('pt-AO', { day: '2-digit', month: 'long', year: 'numeric' })}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 self-end sm:self-center">
                        <div className="text-right">
                          <div className="text-[10px] text-slate-400 uppercase font-bold">Total do Pedido</div>
                          <div className="font-black text-base text-[#FF6B00]">{order.total.toLocaleString('pt-AO')} Kz</div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => generateInvoicePDF(order)}
                            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300"
                            title="Descarregar Fatura PDF"
                          >
                            <Printer className="w-4 h-4 text-[#FF6B00]" />
                          </button>

                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="px-4 py-2 rounded-xl text-xs font-bold bg-[#FF6B00] hover:bg-[#e05e00] text-white transition-colors flex items-center gap-1 shadow-md shadow-[#FF6B00]/20"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Rastrear & Detalhes</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Sub-order items snippet */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {order.sub_encomendas.flatMap(sub => sub.items).slice(0, 2).map(item => (
                        <div key={item.id} className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 dark:bg-slate-900/60">
                          <img src={item.product_image} alt={item.product_name} className="w-9 h-9 rounded object-cover bg-slate-200" />
                          <div className="min-w-0 flex-1 truncate">
                            <div className="font-bold text-slate-900 dark:text-white truncate">{item.product_name}</div>
                            <div className="text-[10px] text-slate-400">{item.quantidade}x • {item.preco.toLocaleString('pt-AO')} Kz</div>
                          </div>
                        </div>
                      ))}
                    </div>

                  </div>
                );
              })
            )}
          </div>

          {/* Recommended Products Section under Orders */}
          <div className="pt-6">
            <RecommendedProducts onNavigate={onNavigate} limit={4} />
          </div>

        </div>
      )}

      {/* Tab: Lembretes de Compra Recorrente */}
      {activeTab === 'lembretes' && (
        <RecurringPurchaseReminders />
      )}

      {/* Tab: Suporte Inteligente com IA (Gemini) */}
      {activeTab === 'suporte_ia' && (
        <AISupportChat />
      )}

      {/* Tab: Recompensas Fiscais & IVA */}
      {activeTab === 'recompensas_fiscais' && (
        <TaxRefundSection onNavigate={onNavigate} />
      )}

      {/* Tab: Clube Fidelização ZUNGA */}
      {activeTab === 'fidelizacao' && (
        <UserLoyaltySection onNavigate={onNavigate} />
      )}

      {/* Tab: Notificações & Alertas */}
      {activeTab === 'notificacoes' && (
        <ClientNotificationCenter
          onNavigate={onNavigate}
          onOpenOrderDetails={(orderId) => {
            const foundOrder = clientOrders.find(o => o.id === orderId || o.numero === orderId);
            if (foundOrder) {
              setSelectedOrder(foundOrder);
            } else {
              addToast('info', 'Encomenda', `A ver detalhes da encomenda ${orderId}`);
            }
          }}
        />
      )}

      {/* Tab: Métodos de Pagamento Guardados */}
      {activeTab === 'pagamentos' && (
        <PaymentMethodsManager />
      )}

      {/* Tab: Recommended Products */}
      {activeTab === 'recomendados' && (
        <RecommendedProducts onNavigate={onNavigate} limit={12} />
      )}

      {/* Tab 2: Lista de Desejos / Favoritos */}
      {activeTab === 'favoritos' && (
        <WishlistSection onNavigate={onNavigate} />
      )}

      {/* Tab 3: Avaliações */}
      {activeTab === 'avaliacoes' && (
        <div className="bg-white dark:bg-[#1E293B] p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
            Minhas Avaliações
          </h2>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 text-xs space-y-2">
            <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
              <span>Sapatilhas Nike Air Force 1</span>
              <div className="flex text-amber-400">
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
              </div>
            </div>
            <p className="text-slate-600 dark:text-slate-300">
              "Produto de excelente qualidade e entrega rápida em Luanda! Recomendo este vendedor no ZUNGA."
            </p>
          </div>
        </div>
      )}

      {/* Detailed Order Modal */}
      <OrderDetailModal
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        order={selectedOrder}
        userRole="CLIENTE"
        onNavigate={onNavigate}
      />

    </div>
  );
};
