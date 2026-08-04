import React, { useState, useEffect, useMemo } from 'react';
import { useOrders } from '../../context/OrderContext';
import { useAuth } from '../../context/AuthContext';
import { OrderNotification } from '../../types/order';
import { 
  Bell, 
  BellRing, 
  BellOff, 
  Package, 
  Tag, 
  Info, 
  CheckCheck, 
  Trash2, 
  ExternalLink, 
  Sparkles, 
  Smartphone, 
  ShieldCheck, 
  Clock, 
  ChevronRight,
  Filter,
  CheckCircle2,
  AlertCircle,
  Volume2,
  VolumeX,
  Send
} from 'lucide-react';

interface ClientNotificationCenterProps {
  onNavigate: (path: string) => void;
  onOpenOrderDetails?: (orderId: string) => void;
}

export interface CustomNotificationItem extends OrderNotification {
  tipo_notificacao?: 'ENCOMENDA' | 'OFERTA' | 'SISTEMA';
  link_acao?: string;
  badge_color?: string;
  desconto_code?: string;
}

// Special Promotional Offers for Angola Market
const INITIAL_PROMO_OFFERS: CustomNotificationItem[] = [
  {
    id: 'promo-1',
    order_id: '',
    user_id: 'cliente',
    user_type: 'CLIENTE',
    titulo: '🔥 Oferta ZUNGA: 15% OFF em Tecnologia',
    mensagem: 'Aproveite o desconto exclusivo de 15% nas lojas de Luanda com o código ZUNGATECH15 nas suas compras acima de 100.000 Kz.',
    lida: false,
    created_at: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    tipo_notificacao: 'OFERTA',
    link_acao: '/pesquisa',
    desconto_code: 'ZUNGATECH15'
  },
  {
    id: 'promo-2',
    order_id: '',
    user_id: 'cliente',
    user_type: 'CLIENTE',
    titulo: '🚚 Frete Grátis na Província de Benguela',
    mensagem: 'Esta semana as entregas para a província de Benguela são totalmente gratuitas em parceiros selecionados!',
    lida: false,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    tipo_notificacao: 'OFERTA',
    link_acao: '/pesquisa'
  },
  {
    id: 'sys-1',
    order_id: '',
    user_id: 'cliente',
    user_type: 'CLIENTE',
    titulo: '🛡️ Sistema de Garantia ZUNGA Ativo',
    mensagem: 'A sua conta do cliente tem proteção de pagamentos e garantia de reembolso em 100% das compras realizadas.',
    lida: true,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    tipo_notificacao: 'SISTEMA'
  }
];

export const ClientNotificationCenter: React.FC<ClientNotificationCenterProps> = ({ 
  onNavigate,
  onOpenOrderDetails 
}) => {
  const { user, addToast } = useAuth();
  const { notifications, markNotificationAsRead, markAllNotificationsAsRead, orders } = useOrders();

  const [activeFilter, setActiveFilter] = useState<'TODAS' | 'ENCOMENDAS' | 'OFERTAS' | 'SISTEMA'>('TODAS');
  const [pushPermission, setPushPermission] = useState<NotificationPermission>('default');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [extraNotifs, setExtraNotifs] = useState<CustomNotificationItem[]>(INITIAL_PROMO_OFFERS);

  // Check browser push notification support on mount
  useEffect(() => {
    if ('Notification' in window) {
      setPushPermission(Notification.permission);
    }
  }, []);

  // Request Web Push Notification Permission
  const requestPushPermission = async () => {
    if (!('Notification' in window)) {
      addToast('error', 'Sem Suporte', 'O seu navegador não suporta Notificações Push do Web Standard.');
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      setPushPermission(permission);

      if (permission === 'granted') {
        addToast('success', 'Notificações Ativadas!', 'Receberá alertas em tempo real sobre o estado dos seus pedidos ZUNGA.');
        
        // Trigger a test notification
        new Notification('Marketplace ZUNGA Angola', {
          body: 'Notificações Push ativadas com sucesso! Acompanhe as suas compras.',
          icon: '/favicon.ico'
        });
      } else if (permission === 'denied') {
        addToast('info', 'Permissão Recusada', 'Ative as permissões nas definições do seu navegador para receber alertas.');
      }
    } catch (err) {
      console.error('Error requesting notification permission:', err);
    }
  };

  // Send a test browser notification
  const sendTestPushNotification = () => {
    if (pushPermission !== 'granted') {
      requestPushPermission();
      return;
    }

    new Notification('📦 Atualização de Encomenda #ZNG-2026-000045', {
      body: 'O seu pedido saiu para entrega com o motorista ZUNGA em Luanda!',
      icon: '/favicon.ico'
    });

    addToast('success', 'Notificação Enviada', 'Consulte a notificação enviada para o seu ambiente de trabalho.');
  };

  // Combine order notifications with special offers
  const allNotificationsList: CustomNotificationItem[] = useMemo(() => {
    const formattedOrderNotifs: CustomNotificationItem[] = notifications.map(n => ({
      ...n,
      tipo_notificacao: 'ENCOMENDA'
    }));

    const combined = [...formattedOrderNotifs, ...extraNotifs];
    return combined.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [notifications, extraNotifs]);

  // Filter list by tab
  const filteredNotifications = useMemo(() => {
    if (activeFilter === 'TODAS') return allNotificationsList;
    if (activeFilter === 'ENCOMENDAS') return allNotificationsList.filter(n => n.tipo_notificacao === 'ENCOMENDA');
    if (activeFilter === 'OFERTAS') return allNotificationsList.filter(n => n.tipo_notificacao === 'OFERTA');
    if (activeFilter === 'SISTEMA') return allNotificationsList.filter(n => n.tipo_notificacao === 'SISTEMA');
    return allNotificationsList;
  }, [allNotificationsList, activeFilter]);

  const unreadCount = allNotificationsList.filter(n => !n.lida).length;

  const handleMarkRead = (id: string) => {
    markNotificationAsRead(id);
    setExtraNotifs(prev => prev.map(n => n.id === id ? { ...n, lida: true } : n));
  };

  const handleClearAll = () => {
    markAllNotificationsAsRead();
    setExtraNotifs(prev => prev.map(n => ({ ...n, lida: true })));
    addToast('info', 'Notificações Lidas', 'Todas as notificações foram marcadas como lidas.');
  };

  const formatRelativeTime = (isoString: string) => {
    const diffMs = Date.now() - new Date(isoString).getTime();
    const diffMin = Math.floor(diffMs / (1000 * 60));
    if (diffMin < 1) return 'Agora mesmo';
    if (diffMin < 60) return `Há ${diffMin} min`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `Há ${diffHours} h`;
    const diffDays = Math.floor(diffHours / 24);
    return `Há ${diffDays} dia(s)`;
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner: Web Push Notification Settings */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white p-6 rounded-3xl border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#FF6B00]/20 border border-[#FF6B00]/30 flex items-center justify-center text-[#FF6B00] shrink-0">
            <BellRing className="w-6 h-6 animate-pulse" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black tracking-tight">Centro de Notificações & Alertas</h2>
              {unreadCount > 0 && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#FF6B00] text-white text-[10px] font-black uppercase tracking-wider animate-bounce">
                  {unreadCount} Novas
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Receba atualizações de encomendas em tempo real e cupons de desconto exclusivos para Angola.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Push Status Badge */}
          <div className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-bold flex items-center gap-2 border border-white/10">
            <Smartphone className="w-4 h-4 text-[#FF6B00]" />
            <span>
              Push Browser: {' '}
              {pushPermission === 'granted' ? (
                <span className="text-emerald-400 font-extrabold">Ativado ✅</span>
              ) : pushPermission === 'denied' ? (
                <span className="text-red-400 font-extrabold">Bloqueado ❌</span>
              ) : (
                <span className="text-amber-400 font-extrabold">Pendente ⚠️</span>
              )}
            </span>
          </div>

          {pushPermission !== 'granted' ? (
            <button
              onClick={requestPushPermission}
              className="px-4 py-2 rounded-xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-[#FF6B00]/30 transition-colors"
            >
              <Bell className="w-4 h-4" />
              <span>Ativar Notificações Push</span>
            </button>
          ) : (
            <button
              onClick={sendTestPushNotification}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center gap-2 border border-slate-700 transition-colors"
            >
              <Send className="w-3.5 h-3.5 text-emerald-400" />
              <span>Testar Notificação</span>
            </button>
          )}

          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
            title={soundEnabled ? 'Sons de Alerta Ativados' : 'Sons Silenciados'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
          </button>
        </div>
      </div>

      {/* Filter Tabs & Quick Action */}
      <div className="bg-white dark:bg-[#1E293B] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        
        {/* Category Filters */}
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto scrollbar-none">
          <button
            onClick={() => setActiveFilter('TODAS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all ${
              activeFilter === 'TODAS'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-md'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Todas ({allNotificationsList.length})</span>
          </button>

          <button
            onClick={() => setActiveFilter('ENCOMENDAS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all ${
              activeFilter === 'ENCOMENDAS'
                ? 'bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/20'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Encomendas</span>
          </button>

          <button
            onClick={() => setActiveFilter('OFERTAS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all ${
              activeFilter === 'OFERTAS'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            <span>Ofertas & Cupons</span>
          </button>

          <button
            onClick={() => setActiveFilter('SISTEMA')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all ${
              activeFilter === 'SISTEMA'
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
            }`}
          >
            <Info className="w-3.5 h-3.5" />
            <span>Avisos ZUNGA</span>
          </button>
        </div>

        {/* Mark all as read */}
        {unreadCount > 0 && (
          <button
            onClick={handleClearAll}
            className="text-xs font-bold text-[#FF6B00] hover:underline flex items-center gap-1 self-end sm:self-center shrink-0"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Marcar todas como lidas</span>
          </button>
        )}

      </div>

      {/* Notifications List */}
      {filteredNotifications.length === 0 ? (
        <div className="p-16 text-center bg-white dark:bg-[#1E293B] rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3 shadow-sm">
          <BellOff className="w-10 h-10 mx-auto text-slate-400" />
          <h3 className="font-bold text-base text-slate-900 dark:text-white">Sem notificações nesta categoria</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            Quando realizar compras ou quando surgirem promoções especiais em Angola, surgirão alertas nesta área.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredNotifications.map((notif) => {
            const isOrder = notif.tipo_notificacao === 'ENCOMENDA';
            const isPromo = notif.tipo_notificacao === 'OFERTA';
            const isSystem = notif.tipo_notificacao === 'SISTEMA';

            return (
              <div
                key={notif.id}
                className={`p-5 rounded-2xl border transition-all duration-200 flex flex-col sm:flex-row items-start justify-between gap-4 ${
                  !notif.lida 
                    ? 'bg-orange-50/50 dark:bg-orange-950/10 border-orange-200 dark:border-orange-900/50 shadow-sm' 
                    : 'bg-white dark:bg-[#1E293B] border-slate-200 dark:border-slate-800 opacity-90'
                }`}
              >
                <div className="flex items-start gap-4">
                  {/* Icon Indicator */}
                  <div className={`p-3 rounded-2xl shrink-0 mt-0.5 ${
                    isOrder 
                      ? 'bg-orange-100 dark:bg-orange-950/40 text-[#FF6B00]' 
                      : isPromo 
                      ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600' 
                      : 'bg-blue-100 dark:bg-blue-950/40 text-blue-600'
                  }`}>
                    {isOrder && <Package className="w-5 h-5" />}
                    {isPromo && <Tag className="w-5 h-5" />}
                    {isSystem && <ShieldCheck className="w-5 h-5" />}
                  </div>

                  {/* Text Details */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider ${
                        isOrder ? 'bg-orange-100 text-[#FF6B00] dark:bg-orange-950/50' :
                        isPromo ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/50' :
                        'bg-blue-100 text-blue-600 dark:bg-blue-950/50'
                      }`}>
                        {isOrder ? 'Encomenda' : isPromo ? 'Oferta Especial' : 'Sistema'}
                      </span>

                      {!notif.lida && (
                        <span className="w-2 h-2 rounded-full bg-[#FF6B00] animate-ping" />
                      )}

                      <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatRelativeTime(notif.created_at)}
                      </span>
                    </div>

                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                      {notif.titulo}
                    </h4>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                      {notif.mensagem}
                    </p>

                    {/* Promo Code Copy Box */}
                    {notif.desconto_code && (
                      <div className="mt-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold text-[#FF6B00]">
                        <span>Código: {notif.desconto_code}</span>
                        <button
                          onClick={() => {
                            if (navigator.clipboard) {
                              navigator.clipboard.writeText(notif.desconto_code || '');
                              addToast('success', 'Código Copiado', 'Aproveite o desconto no checkout!');
                            }
                          }}
                          className="hover:underline text-[10px] text-slate-500 uppercase font-sans font-extrabold"
                        >
                          Copiar
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Action buttons */}
                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  {!notif.lida && (
                    <button
                      onClick={() => handleMarkRead(notif.id)}
                      className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
                      title="Marcar como lida"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                  )}

                  {isOrder && notif.order_id && (
                    <button
                      onClick={() => {
                        handleMarkRead(notif.id);
                        if (onOpenOrderDetails) {
                          onOpenOrderDetails(notif.order_id);
                        } else {
                          onNavigate('/dashboard-cliente');
                        }
                      }}
                      className="px-3.5 py-2 rounded-xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-[#FF6B00]/20 transition-colors"
                    >
                      <span>Ver Pedido</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {isPromo && (
                    <button
                      onClick={() => {
                        handleMarkRead(notif.id);
                        onNavigate(notif.link_acao || '/pesquisa');
                      }}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md transition-colors"
                    >
                      <span>Aproveitar</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
