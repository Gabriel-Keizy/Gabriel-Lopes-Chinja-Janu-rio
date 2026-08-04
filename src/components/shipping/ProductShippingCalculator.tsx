import React, { useState } from 'react';
import { 
  Truck, 
  MapPin, 
  Clock, 
  Zap, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  Search,
  Calculator,
  ChevronDown
} from 'lucide-react';
import { DeliveryRateRule } from '../vendor/VendorDeliveryRatesManager';

interface ProductShippingCalculatorProps {
  productPrice: number;
  productProvincia?: string;
  storeId?: string;
  storeName?: string;
}

const DEFAULT_ANGOLA_RATES: DeliveryRateRule[] = [
  { id: 'rate-1', provincia: 'Luanda', municipio: 'Luanda Centro (Ingombota/Maianga)', custoKz: 2000, prazoDias: '1 dia útil', ativo: true, expressDisponivel: true, custoExpressKz: 3500 },
  { id: 'rate-2', provincia: 'Luanda', municipio: 'Talatona & Kilamba', custoKz: 2500, prazoDias: '1 dia útil', ativo: true, expressDisponivel: true, custoExpressKz: 4000 },
  { id: 'rate-3', provincia: 'Luanda', municipio: 'Viana & Cacuaco', custoKz: 3500, prazoDias: '1-2 dias úteis', ativo: true, expressDisponivel: true, custoExpressKz: 5500 },
  { id: 'rate-4', provincia: 'Luanda', municipio: 'Icolo e Bengo / Quiçama', custoKz: 5000, prazoDias: '2 dias úteis', ativo: true, expressDisponivel: false },
  { id: 'rate-5', provincia: 'Benguela', municipio: 'Benguela / Lobito / Catumbela', custoKz: 6500, prazoDias: '2-3 dias úteis', ativo: true, expressDisponivel: false },
  { id: 'rate-6', provincia: 'Huambo', municipio: 'Huambo Centro / Caála', custoKz: 7500, prazoDias: '3 dias úteis', ativo: true, expressDisponivel: false },
  { id: 'rate-7', provincia: 'Huíla', municipio: 'Lubango / Humpata', custoKz: 8000, prazoDias: '3-4 dias úteis', ativo: true, expressDisponivel: false },
  { id: 'rate-8', provincia: 'Cabinda', municipio: 'Cabinda Centro', custoKz: 9500, prazoDias: '3-5 dias úteis', ativo: true, expressDisponivel: false },
  { id: 'rate-9', provincia: 'Cuanza Sul', municipio: 'Sumbe / Amboim', custoKz: 6000, prazoDias: '2-3 dias úteis', ativo: true, expressDisponivel: false },
];

const PROVINCIAS_ANGOLA = [
  'Luanda', 'Benguela', 'Huambo', 'Huíla', 'Cabinda', 'Cuanza Sul', 'Cuanza Norte', 
  'Bengo', 'Malanje', 'Namibe', 'Uíge', 'Zaire', 'Lunda Norte', 'Lunda Sul', 
  'Moxico', 'Bié', 'Cuando Cubango', 'Cunene'
];

export const ProductShippingCalculator: React.FC<ProductShippingCalculatorProps> = ({
  productPrice,
  productProvincia = 'Luanda',
  storeId,
  storeName = 'Vendedor'
}) => {
  const [selectedProvincia, setSelectedProvincia] = useState<string>('Luanda');
  const [selectedMunicipio, setSelectedMunicipio] = useState<string>('Talatona & Kilamba');
  const [customMunicipioInput, setCustomMunicipioInput] = useState<string>('');
  const [shippingMode, setShippingMode] = useState<'normal' | 'express'>('normal');
  const [isCalculated, setIsCalculated] = useState<boolean>(true);

  // Load rates from vendor storage if available
  const getVendorRates = (): DeliveryRateRule[] => {
    if (storeId) {
      try {
        const saved = localStorage.getItem(`zunga_vendor_rates_${storeId}`);
        if (saved) return JSON.parse(saved);
      } catch (e) {
        console.error('Error reading vendor rates', e);
      }
    }
    return DEFAULT_ANGOLA_RATES;
  };

  const currentRates = getVendorRates();
  
  // Available municipalities for the selected province
  const availableRulesForProv = currentRates.filter(r => r.provincia === selectedProvincia && r.ativo);

  // Free shipping threshold
  const freeShippingThreshold = 75000; // 75,000 Kz
  const isFreeShipping = productPrice >= freeShippingThreshold;

  // Selected matching rule
  const matchedRule = availableRulesForProv.find(
    r => r.municipio === selectedMunicipio
  ) || availableRulesForProv[0] || {
    id: 'fallback',
    provincia: selectedProvincia,
    municipio: 'Geral',
    custoKz: selectedProvincia === 'Luanda' ? 3000 : 7000,
    prazoDias: selectedProvincia === 'Luanda' ? '1-2 dias úteis' : '3-4 dias úteis',
    ativo: true,
    expressDisponivel: selectedProvincia === 'Luanda',
    custoExpressKz: 5000
  };

  // Fees
  const baseFee = isFreeShipping ? 0 : matchedRule.custoKz;
  const expressFee = isFreeShipping ? (matchedRule.custoExpressKz ? matchedRule.custoExpressKz - matchedRule.custoKz : 2000) : (matchedRule.custoExpressKz || baseFee + 2000);
  const finalFee = shippingMode === 'express' ? expressFee : baseFee;

  return (
    <div className="p-5 rounded-3xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 space-y-4 text-xs">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-[#FF6B00]/10 text-[#FF6B00]">
            <Truck className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">
              Simulador de Frete e Prazo de Entrega
            </h4>
            <p className="text-[11px] text-slate-500">
              Calcule a estimativa de envio para a sua morada em Angola
            </p>
          </div>
        </div>

        {isFreeShipping && (
          <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-extrabold text-[10px] uppercase border border-emerald-500/20 flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Frete Grátis Qualificado
          </span>
        )}
      </div>

      {/* Selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
            Província de Destino
          </label>
          <select
            value={selectedProvincia}
            onChange={(e) => {
              setSelectedProvincia(e.target.value);
              setIsCalculated(true);
            }}
            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold text-slate-900 dark:text-white"
          >
            {PROVINCIAS_ANGOLA.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
            Município / Zonas
          </label>
          {availableRulesForProv.length > 0 ? (
            <select
              value={selectedMunicipio}
              onChange={(e) => {
                setSelectedMunicipio(e.target.value);
                setIsCalculated(true);
              }}
              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold text-slate-900 dark:text-white"
            >
              {availableRulesForProv.map(r => (
                <option key={r.id} value={r.municipio}>{r.municipio}</option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              value={customMunicipioInput}
              onChange={(e) => setCustomMunicipioInput(e.target.value)}
              placeholder="Digite o seu município..."
              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
            />
          )}
        </div>
      </div>

      {/* Calculated Shipping Result Card */}
      {isCalculated && (
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-3 shadow-sm">
          {/* Service Mode Selector */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setShippingMode('normal')}
              className={`p-3 rounded-xl text-left border transition-all flex flex-col justify-between ${
                shippingMode === 'normal'
                  ? 'border-[#FF6B00] bg-orange-500/5 ring-2 ring-[#FF6B00]/20'
                  : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5 text-[#FF6B00]" />
                  <span>Entrega Normal</span>
                </span>
                {shippingMode === 'normal' && (
                  <CheckCircle2 className="w-4 h-4 text-[#FF6B00]" />
                )}
              </div>
              <div className="mt-2 space-y-0.5">
                <div className="font-black text-sm text-[#FF6B00]">
                  {isFreeShipping ? 'GRÁTIS' : `${baseFee.toLocaleString('pt-AO')} Kz`}
                </div>
                <div className="text-[10px] text-slate-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{matchedRule.prazoDias}</span>
                </div>
              </div>
            </button>

            {matchedRule.expressDisponivel ? (
              <button
                type="button"
                onClick={() => setShippingMode('express')}
                className={`p-3 rounded-xl text-left border transition-all flex flex-col justify-between ${
                  shippingMode === 'express'
                    ? 'border-blue-500 bg-blue-500/5 ring-2 ring-blue-500/20'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5" />
                    <span>Envio Express</span>
                  </span>
                  {shippingMode === 'express' && (
                    <CheckCircle2 className="w-4 h-4 text-blue-500" />
                  )}
                </div>
                <div className="mt-2 space-y-0.5">
                  <div className="font-black text-sm text-blue-500">
                    {expressFee.toLocaleString('pt-AO')} Kz
                  </div>
                  <div className="text-[10px] text-slate-500 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>Mesmo dia / 24h</span>
                  </div>
                </div>
              </button>
            ) : (
              <div className="p-3 rounded-xl border border-dashed border-slate-200 dark:border-slate-700 text-slate-400 flex flex-col justify-center text-center">
                <span className="font-bold text-[11px]">Envio Express</span>
                <span className="text-[10px]">Indisponível nesta zona</span>
              </div>
            )}
          </div>

          {/* Delivery Guarantee Note */}
          <div className="flex items-start gap-2 pt-1 text-[11px] text-slate-500">
            <MapPin className="w-3.5 h-3.5 text-[#FF6B00] shrink-0 mt-0.5" />
            <span>
              Entrega direta em <strong>{selectedMunicipio}, {selectedProvincia}</strong> enviada por <strong>{storeName}</strong>.
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
