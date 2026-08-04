import React from 'react';
import { OrderStatus } from '../../types/order';
import { 
  FileText, 
  CheckCircle2, 
  Package, 
  Truck, 
  Home, 
  XCircle, 
  RotateCcw,
  Clock,
  MapPin,
  AlertTriangle
} from 'lucide-react';

interface OrderTimelineProps {
  status: OrderStatus;
  createdAt: string;
  updatedAt?: string;
  trackingNumber?: string;
  estimatedDelivery?: string;
}

export const OrderTimeline: React.FC<OrderTimelineProps> = ({
  status,
  createdAt,
  updatedAt,
  trackingNumber,
  estimatedDelivery = '1 - 3 Dias Úteis'
}) => {

  const isCancelled = status === 'CANCELADO';
  const isRefunded = status === 'REEMBOLSADO';

  // Standard Order Lifecycle Steps
  const steps = [
    { key: 'CREATED', label: 'Pedido Criado', icon: FileText },
    { key: 'CONFIRMED', label: 'Pedido Confirmado', icon: CheckCircle2 },
    { key: 'PREPARING', label: 'Em Preparação', icon: Package },
    { key: 'SHIPPED', label: 'Enviado / Em Trânsito', icon: Truck },
    { key: 'DELIVERED', label: 'Entregue', icon: Home },
  ];

  // Calculate active step index based on status
  const getStepIndex = (st: OrderStatus): number => {
    switch (st) {
      case 'PENDENTE':
      case 'AGUARDANDO_CONFIRMACAO':
        return 0;
      case 'CONFIRMADO':
        return 1;
      case 'EM_PREPARACAO':
      case 'PRONTO_PARA_ENVIO':
        return 2;
      case 'EM_TRANSITO':
        return 3;
      case 'ENTREGUE':
        return 4;
      default:
        return 0;
    }
  };

  const currentStepIdx = getStepIndex(status);

  return (
    <div className="bg-slate-50 dark:bg-slate-900/60 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-6">
      
      {/* Header Info Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800 text-xs">
        <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-200">
          <Clock className="w-4 h-4 text-[#FF6B00]" />
          <span>Data do Pedido: {new Date(createdAt).toLocaleDateString('pt-AO', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
        </div>

        {estimatedDelivery && !isCancelled && !isRefunded && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-100 text-[#FF6B00] dark:bg-orange-950/40 dark:text-orange-400 font-bold text-[11px]">
            <Truck className="w-3.5 h-3.5" />
            <span>Previsão de Entrega: {estimatedDelivery}</span>
          </div>
        )}
      </div>

      {/* Special State Display if Cancelled or Refunded */}
      {isCancelled ? (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 flex items-center gap-3 text-red-800 dark:text-red-300">
          <XCircle className="w-6 h-6 shrink-0 text-red-500" />
          <div className="text-xs">
            <div className="font-bold text-sm">Encomenda Cancelada</div>
            <p className="text-red-600 dark:text-red-400 mt-0.5">
              Esta encomenda foi cancelada. Caso tenha havido qualquer débito, o valor foi retido ou será estornado.
            </p>
          </div>
        </div>
      ) : isRefunded ? (
        <div className="p-4 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900 flex items-center gap-3 text-purple-800 dark:text-purple-300">
          <RotateCcw className="w-6 h-6 shrink-0 text-purple-500" />
          <div className="text-xs">
            <div className="font-bold text-sm">Encomenda Reembolsada</div>
            <p className="text-purple-600 dark:text-purple-400 mt-0.5">
              O reembolso desta encomenda foi processado com sucesso de acordo com a política ZUNGA.
            </p>
          </div>
        </div>
      ) : (
        /* Visual Step Timeline Bar */
        <div className="relative py-2">
          {/* Connecting Line */}
          <div className="absolute top-5 left-6 right-6 h-1 bg-slate-200 dark:bg-slate-700 -z-0 rounded-full" />
          <div 
            className="absolute top-5 left-6 h-1 bg-[#FF6B00] transition-all duration-500 -z-0 rounded-full"
            style={{ width: `${(currentStepIdx / (steps.length - 1)) * 90}%` }}
          />

          <div className="grid grid-cols-5 gap-1 relative z-10">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              const isDone = idx <= currentStepIdx;
              const isCurrent = idx === currentStepIdx;

              return (
                <div key={step.key} className="flex flex-col items-center text-center space-y-2">
                  <div 
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-black transition-all ${
                      isDone
                        ? 'bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/30 ring-4 ring-orange-100 dark:ring-orange-950'
                        : 'bg-white dark:bg-slate-800 text-slate-400 border-2 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {isDone ? <Icon className="w-4 h-4" /> : idx + 1}
                  </div>

                  <span className={`text-[11px] font-bold leading-tight max-w-[80px] ${
                    isCurrent 
                      ? 'text-[#FF6B00] dark:text-orange-400 font-extrabold' 
                      : isDone 
                      ? 'text-slate-800 dark:text-slate-200' 
                      : 'text-slate-400'
                  }`}>
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tracking Note if In Transit */}
      {status === 'EM_TRANSITO' && (
        <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-blue-900 dark:text-blue-200">
            <MapPin className="w-4 h-4 text-blue-500 shrink-0" />
            <span>A sua encomenda está em trânsito com a transportadora oficial ZUNGA Delivery.</span>
          </div>
          {trackingNumber && (
            <span className="font-mono font-bold text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded">
              {trackingNumber}
            </span>
          )}
        </div>
      )}

    </div>
  );
};
