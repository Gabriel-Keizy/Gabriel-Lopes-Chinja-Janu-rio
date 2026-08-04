import React from 'react';
import { OrderHistoryLog } from '../../types/order';
import { X, Clock, UserCheck, ShieldCheck, FileSpreadsheet, ArrowRight } from 'lucide-react';

interface OrderHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderNumber: string;
  historyLogs: OrderHistoryLog[];
}

export const OrderHistoryModal: React.FC<OrderHistoryModalProps> = ({
  isOpen,
  onClose,
  orderNumber,
  historyLogs,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#1E293B] rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FF6B00]/10 text-[#FF6B00] flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span>Centro de Histórico & Auditoria</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-mono">
                  {orderNumber}
                </span>
              </h3>
              <p className="text-xs text-slate-500">
                Registo cronológico e rastreabilidade do ciclo de vida da encomenda
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body: Timeline Logs */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {historyLogs.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">
              Nenhum histórico registado para esta encomenda.
            </div>
          ) : (
            <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
              {historyLogs.map((log) => {
                const dateFormatted = new Date(log.created_at).toLocaleDateString('pt-AO', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });

                const badgeColor = 
                  log.utilizador_tipo === 'ADMIN' 
                    ? 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300' 
                    : log.utilizador_tipo === 'VENDEDOR' 
                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300' 
                    : log.utilizador_tipo === 'SISTEMA'
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300';

                return (
                  <div key={log.id} className="relative group">
                    {/* Circle Dot */}
                    <div className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-[#FF6B00] ring-4 ring-white dark:ring-[#1E293B]" />

                    <div className="bg-slate-50 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-2">
                      {/* Top Bar */}
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                          <UserCheck className="w-3.5 h-3.5 text-[#FF6B00]" />
                          <span>{log.utilizador_nome}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${badgeColor}`}>
                            {log.utilizador_tipo}
                          </span>
                        </div>

                        <span className="text-[11px] font-mono text-slate-400">
                          {dateFormatted}
                        </span>
                      </div>

                      {/* Transition details */}
                      <div className="flex items-center gap-2 text-xs font-bold pt-1">
                        {log.estado_anterior && (
                          <>
                            <span className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                              {log.estado_anterior.replace(/_/g, ' ')}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                          </>
                        )}
                        <span className="px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-extrabold">
                          {log.novo_estado.replace(/_/g, ' ')}
                        </span>
                      </div>

                      {/* Note */}
                      {log.observacao && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 italic pt-1 border-t border-slate-200/60 dark:border-slate-800/80">
                          "{log.observacao}"
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-slate-700 hover:bg-slate-800 font-bold text-xs transition-colors"
          >
            Fechar Auditoria
          </button>
        </div>

      </div>
    </div>
  );
};
