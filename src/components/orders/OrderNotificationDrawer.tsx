import React from 'react';
import { useOrders } from '../../context/OrderContext';
import { X, Bell, CheckCircle2, Clock, Truck, ShieldCheck, Check } from 'lucide-react';

interface OrderNotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenOrder?: (orderId: string) => void;
}

export const OrderNotificationDrawer: React.FC<OrderNotificationDrawerProps> = ({
  isOpen,
  onClose,
  onOpenOrder,
}) => {
  const { notifications, markNotificationAsRead, markAllNotificationsAsRead } = useOrders();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-end">
      <div className="bg-white dark:bg-[#1E293B] w-full max-w-md h-full shadow-2xl flex flex-col border-l border-slate-200 dark:border-slate-800 animate-in slide-in-from-right duration-200">
        
        {/* Drawer Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900">
          <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white text-base">
            <Bell className="w-5 h-5 text-[#FF6B00]" />
            <span>Notificações de Encomendas</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={markAllNotificationsAsRead}
              className="text-xs text-[#FF6B00] hover:underline font-bold flex items-center gap-1"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Marcar lidas</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* List Body */}
        <div className="p-4 overflow-y-auto space-y-3 flex-1">
          {notifications.length === 0 ? (
            <div className="text-center py-16 text-slate-400 space-y-2">
              <Bell className="w-8 h-8 mx-auto text-slate-300" />
              <p className="text-xs font-bold">Sem novas notificações de encomendas.</p>
            </div>
          ) : (
            notifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => {
                  markNotificationAsRead(notif.id);
                  if (onOpenOrder) onOpenOrder(notif.order_id);
                }}
                className={`p-4 rounded-2xl border transition-all cursor-pointer relative ${
                  !notif.lida
                    ? 'bg-orange-50/60 dark:bg-orange-950/20 border-orange-200 dark:border-orange-900/60'
                    : 'bg-slate-50 dark:bg-slate-900/50 border-slate-200/80 dark:border-slate-800'
                }`}
              >
                {!notif.lida && (
                  <span className="w-2 h-2 rounded-full bg-[#FF6B00] absolute top-3 right-3 animate-pulse" />
                )}

                <div className="font-black text-slate-900 dark:text-white text-xs flex items-center gap-2">
                  <span>{notif.titulo}</span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                  {notif.mensagem}
                </p>

                <div className="text-[10px] text-slate-400 font-mono mt-2">
                  {new Date(notif.created_at).toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
};
