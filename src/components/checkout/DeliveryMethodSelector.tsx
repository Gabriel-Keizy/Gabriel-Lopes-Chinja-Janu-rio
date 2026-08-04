import React from 'react';
import { DeliveryMethodType, AngolaProvince } from '../../types/checkout';
import { Truck, Store, Clock, ShieldCheck, MapPin, PackageCheck } from 'lucide-react';

interface DeliveryMethodSelectorProps {
  selectedMethod: DeliveryMethodType;
  onSelectMethod: (method: DeliveryMethodType) => void;
  province: AngolaProvince;
  itemCount: number;
}

export const DeliveryMethodSelector: React.FC<DeliveryMethodSelectorProps> = ({
  selectedMethod,
  onSelectMethod,
  province,
  itemCount,
}) => {
  // Dynamic cost calculation based on province
  const isLuanda = province === 'Luanda';

  const options = [
    {
      id: 'local_express' as DeliveryMethodType,
      title: 'Entrega Express Domiciliária',
      subtitle: isLuanda ? 'Receba em Luanda no mesmo dia ou em 24h' : 'Entrega directa no seu endereço',
      estimatedDays: isLuanda ? '24 Horas (Express)' : '1 - 2 Dias Úteis',
      baseCost: isLuanda ? 1500 : 3500,
      badge: 'Mais Popular',
      icon: Truck,
    },
    {
      id: 'national_courier' as DeliveryMethodType,
      title: 'Transportadora Nacional Partner',
      subtitle: `Envio seguro para a província de ${province}`,
      estimatedDays: isLuanda ? '2 - 3 Dias Úteis' : '3 - 5 Dias Úteis',
      baseCost: isLuanda ? 2500 : 5000,
      badge: 'Protecção ZUNGA Express',
      icon: PackageCheck,
    },
    {
      id: 'pickup' as DeliveryMethodType,
      title: 'Levantamento na Loja / Ponto ZUNGA',
      subtitle: 'Levante gratuitamente nos pontos autorizados do vendedor',
      estimatedDays: 'Imediato (Após confirmação)',
      baseCost: 0,
      badge: 'Grátis',
      icon: Store,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Truck className="w-4 h-4 text-[#FF6B00]" />
          <span>Opção de Envio para {province} ({itemCount} artigo{itemCount > 1 ? 's' : ''})</span>
        </h3>
        <span className="text-xs text-slate-500 font-medium">
          Cálculo baseado em localização e volume
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {options.map((opt) => {
          const isSelected = selectedMethod === opt.id;
          const IconComponent = opt.icon;

          return (
            <div
              key={opt.id}
              onClick={() => onSelectMethod(opt.id)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer relative flex flex-col justify-between ${
                isSelected
                  ? 'border-[#FF6B00] bg-orange-50/40 dark:bg-orange-950/20 shadow-md ring-2 ring-[#FF6B00]/20'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="w-9 h-9 rounded-xl bg-orange-100 dark:bg-orange-950 text-[#FF6B00] flex items-center justify-center">
                    <IconComponent className="w-5 h-5" />
                  </div>

                  {opt.badge && (
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      opt.baseCost === 0 
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' 
                        : 'bg-orange-100 text-[#FF6B00] dark:bg-orange-950'
                    }`}>
                      {opt.badge}
                    </span>
                  )}
                </div>

                <h4 className="text-xs font-black text-slate-900 dark:text-white mb-1">
                  {opt.title}
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug mb-3">
                  {opt.subtitle}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
                <div className="flex items-center gap-1 text-slate-500 text-[10px]">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{opt.estimatedDays}</span>
                </div>

                <div className="text-right font-black text-[#FF6B00]">
                  {opt.baseCost === 0 ? 'Grátis' : `${opt.baseCost.toLocaleString('pt-AO')} Kz`}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-400">
        <ShieldCheck className="w-4 h-4 text-emerald-500 flex-shrink-0" />
        <span>
          Todos os envios ZUNGA incluem rastreamento em tempo real e seguro contra extravio de encomendas.
        </span>
      </div>
    </div>
  );
};
