import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  Truck, 
  MapPin, 
  Plus, 
  Edit2, 
  Trash2, 
  Save, 
  CheckCircle2, 
  DollarSign, 
  Clock, 
  Search, 
  Filter, 
  ShieldCheck, 
  Zap, 
  Sparkles, 
  Info,
  Layers,
  ArrowRight
} from 'lucide-react';

export interface DeliveryRateRule {
  id: string;
  provincia: string;
  municipio: string; // 'Todos' or specific municipality
  custoKz: number;
  prazoDias: string;
  ativo: boolean;
  expressDisponivel: boolean;
  custoExpressKz?: number;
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

export const VendorDeliveryRatesManager: React.FC = () => {
  const { user, addToast } = useAuth();
  const storageKey = user ? `zunga_vendor_rates_${user.id}` : 'zunga_vendor_rates_default';

  // State
  const [rates, setRates] = useState<DeliveryRateRule[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading vendor delivery rates', e);
    }
    return DEFAULT_ANGOLA_RATES;
  });

  const [freeShippingThreshold, setFreeShippingThreshold] = useState<number>(75000);
  const [enableFreeShipping, setEnableFreeShipping] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProvinciaFilter, setSelectedProvinciaFilter] = useState<string>('todas');

  // Modal / Form state for New/Edit rate
  const [showModal, setShowModal] = useState(false);
  const [editingRate, setEditingRate] = useState<DeliveryRateRule | null>(null);

  const [formProvincia, setFormProvincia] = useState('Luanda');
  const [formMunicipio, setFormMunicipio] = useState('');
  const [formCusto, setFormCusto] = useState('3000');
  const [formPrazo, setFormPrazo] = useState('1-2 dias úteis');
  const [formExpress, setFormExpress] = useState(false);
  const [formCustoExpress, setFormCustoExpress] = useState('5000');

  // Test Calculator State
  const [calcProvincia, setCalcProvincia] = useState('Luanda');
  const [calcValorPedido, setCalcValorPedido] = useState('50000');

  const handleSaveAll = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(rates));
      addToast('success', 'Taxas de Entrega Guardadas!', 'As regras de envio por região foram atualizadas para os seus clientes.');
    } catch (err) {
      addToast('error', 'Erro ao Guardar', 'Não foi possível guardar as configurações de envio.');
    }
  };

  const handleOpenAddModal = () => {
    setEditingRate(null);
    setFormProvincia('Luanda');
    setFormMunicipio('');
    setFormCusto('3000');
    setFormPrazo('1-2 dias úteis');
    setFormExpress(false);
    setFormCustoExpress('5000');
    setShowModal(true);
  };

  const handleOpenEditModal = (rule: DeliveryRateRule) => {
    setEditingRate(rule);
    setFormProvincia(rule.provincia);
    setFormMunicipio(rule.municipio);
    setFormCusto(rule.custoKz.toString());
    setFormPrazo(rule.prazoDias);
    setFormExpress(rule.expressDisponivel);
    setFormCustoExpress(rule.custoExpressKz ? rule.custoExpressKz.toString() : '5000');
    setShowModal(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formMunicipio.trim()) {
      addToast('error', 'Campo Obrigatório', 'Especifique o município ou região de entrega.');
      return;
    }

    const costNum = parseFloat(formCusto) || 0;
    const expressCostNum = formExpress ? (parseFloat(formCustoExpress) || 0) : undefined;

    if (editingRate) {
      setRates(prev => prev.map(r => r.id === editingRate.id ? {
        ...r,
        provincia: formProvincia,
        municipio: formMunicipio,
        custoKz: costNum,
        prazoDias: formPrazo,
        expressDisponivel: formExpress,
        custoExpressKz: expressCostNum
      } : r));
      addToast('success', 'Taxa Atualizada', `Regra para ${formMunicipio} (${formProvincia}) atualizada.`);
    } else {
      const newRule: DeliveryRateRule = {
        id: 'rate-' + Date.now(),
        provincia: formProvincia,
        municipio: formMunicipio,
        custoKz: costNum,
        prazoDias: formPrazo,
        ativo: true,
        expressDisponivel: formExpress,
        custoExpressKz: expressCostNum
      };
      setRates(prev => [newRule, ...prev]);
      addToast('success', 'Nova Taxa Adicionada', `Regra de envio para ${formMunicipio} criada.`);
    }

    setShowModal(false);
  };

  const handleToggleRuleStatus = (id: string) => {
    setRates(prev => prev.map(r => r.id === id ? { ...r, ativo: !r.ativo } : r));
  };

  const handleDeleteRule = (id: string) => {
    if (window.confirm('Tem certeza que deseja remover esta regra de taxa de entrega?')) {
      setRates(prev => prev.filter(r => r.id !== id));
      addToast('info', 'Regra Removida', 'A taxa de entrega foi eliminada.');
    }
  };

  const handleResetDefaults = () => {
    if (window.confirm('Restaurar as taxas de entrega padrão para as províncias de Angola?')) {
      setRates(DEFAULT_ANGOLA_RATES);
      localStorage.setItem(storageKey, JSON.stringify(DEFAULT_ANGOLA_RATES));
      addToast('success', 'Taxas Restauradas', 'Configurações padrão de Angola recarregadas.');
    }
  };

  // Filtered rates
  const filteredRates = rates.filter(r => {
    const matchesProv = selectedProvinciaFilter === 'todas' || r.provincia === selectedProvinciaFilter;
    const matchesSearch = r.provincia.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          r.municipio.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesProv && matchesSearch;
  });

  // Calculate delivery fee for test simulation
  const calcOrderVal = parseFloat(calcValorPedido) || 0;
  const isFreeShippingApplied = enableFreeShipping && calcOrderVal >= freeShippingThreshold;
  const matchedRatesForCalc = rates.filter(r => r.provincia === calcProvincia && r.ativo);
  const sampleFee = isFreeShippingApplied ? 0 : (matchedRatesForCalc[0]?.custoKz || 3000);

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-2xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF6B00]/20 text-[#FF6B00] text-xs font-bold uppercase tracking-wider">
            <Truck className="w-3.5 h-3.5" /> Logística & Envios em Angola
          </div>
          <h2 className="text-2xl font-black">Gestão de Taxas de Entrega Por Província</h2>
          <p className="text-xs text-slate-300 max-w-xl">
            Defina custos de envio personalizados por município e província (Luanda, Benguela, Huambo, etc.), prazos de entrega e condições de Frete Grátis.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleResetDefaults}
            className="px-4 py-2.5 rounded-xl font-bold text-xs bg-white/10 hover:bg-white/20 text-slate-200 border border-white/20 transition-all"
          >
            Restaurar Padrão Angola
          </button>

          <button
            onClick={handleOpenAddModal}
            className="px-5 py-2.5 rounded-xl font-bold text-xs bg-[#FF6B00] hover:bg-[#e05e00] text-white shadow-lg shadow-[#FF6B00]/30 transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Adicionar Regra de Envio</span>
          </button>
        </div>
      </div>

      {/* Global Shipping Policy Controls (Free Shipping Threshold) */}
      <div className="p-6 rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 shadow-md space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
          <Sparkles className="w-5 h-5 text-emerald-500" />
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">
            Incentivo de Frete Grátis (Envio Gratuito por Valor de Compra)
          </h3>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={enableFreeShipping}
                onChange={(e) => setEnableFreeShipping(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500" />
            </label>
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white">Oferecer Frete Grátis aos Clientes</div>
              <div className="text-[11px] text-slate-500">Aplica-se automaticamente no Checkout quando o valor do pedido atinge o limite</div>
            </div>
          </div>

          {enableFreeShipping && (
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-400 whitespace-nowrap">Em compras superiores a:</span>
              <div className="relative">
                <input
                  type="number"
                  value={freeShippingThreshold}
                  onChange={(e) => setFreeShippingThreshold(parseFloat(e.target.value) || 0)}
                  className="w-36 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-xs pr-8 text-slate-900 dark:text-white"
                />
                <span className="absolute right-2.5 top-2 text-xs font-bold text-slate-400">Kz</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Simulator / Test Box */}
      <div className="p-5 rounded-2xl bg-orange-500/5 dark:bg-orange-950/20 border border-orange-500/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#FF6B00] text-white">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-slate-900 dark:text-white">Simulador de Frete no Checkout</div>
            <div className="text-slate-500">Testar como a taxa é calculada para o cliente</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <select
            value={calcProvincia}
            onChange={(e) => setCalcProvincia(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold text-xs"
          >
            {PROVINCIAS_ANGOLA.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>

          <div className="relative">
            <input
              type="number"
              value={calcValorPedido}
              onChange={(e) => setCalcValorPedido(e.target.value)}
              placeholder="Valor do Pedido Kz"
              className="w-32 px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold text-xs"
            />
          </div>

          <div className="px-4 py-2 rounded-xl bg-slate-900 text-white font-mono font-bold flex items-center gap-1.5 shrink-0">
            <span>Frete:</span>
            <span className={isFreeShippingApplied ? 'text-emerald-400 font-black' : 'text-amber-400 font-black'}>
              {isFreeShippingApplied ? 'GRÁTIS (0 Kz)' : `${sampleFee.toLocaleString('pt-AO')} Kz`}
            </span>
          </div>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="bg-white dark:bg-[#1E293B] p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-black text-base text-slate-900 dark:text-white flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#FF6B00]" />
              <span>Tabela de Taxas de Entrega Configuradas ({rates.length})</span>
            </h3>
            <p className="text-xs text-slate-500">Ative ou edite o valor do frete e os prazos praticados pela sua loja em cada zona.</p>
          </div>

          <button
            onClick={handleSaveAll}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-lg shadow-emerald-600/20 transition-all flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Guardar Alterações</span>
          </button>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Pesquisar província ou município (ex: Luanda, Talatona, Benguela)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={selectedProvinciaFilter}
              onChange={(e) => setSelectedProvinciaFilter(e.target.value)}
              className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 w-full sm:w-auto"
            >
              <option value="todas">Todas as Províncias</option>
              {PROVINCIAS_ANGOLA.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Rates Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                <th className="pb-3">Província</th>
                <th className="pb-3">Município / Região</th>
                <th className="pb-3 text-right">Taxa Normal (Kz)</th>
                <th className="pb-3 text-center">Prazo Estimado</th>
                <th className="pb-3 text-right">Taxa Expressa (Kz)</th>
                <th className="pb-3 text-center">Estado</th>
                <th className="pb-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredRates.length > 0 ? (
                filteredRates.map((rule) => (
                  <tr key={rule.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 font-bold text-slate-900 dark:text-white">
                      {rule.provincia}
                    </td>
                    <td className="py-3.5 text-slate-600 dark:text-slate-300 font-medium">
                      {rule.municipio}
                    </td>
                    <td className="py-3.5 text-right font-black text-[#FF6B00]">
                      {rule.custoKz.toLocaleString('pt-AO')} Kz
                    </td>
                    <td className="py-3.5 text-center">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-bold text-[10px] text-slate-600 dark:text-slate-300">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {rule.prazoDias}
                      </span>
                    </td>
                    <td className="py-3.5 text-right font-bold text-blue-500">
                      {rule.expressDisponivel && rule.custoExpressKz
                        ? `${rule.custoExpressKz.toLocaleString('pt-AO')} Kz`
                        : <span className="text-slate-300 dark:text-slate-600 text-[10px]">Indisponível</span>}
                    </td>
                    <td className="py-3.5 text-center">
                      <button
                        onClick={() => handleToggleRuleStatus(rule.id)}
                        className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] border transition-all ${
                          rule.ativo
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                            : 'bg-slate-100 text-slate-400 border-slate-200'
                        }`}
                      >
                        {rule.ativo ? 'Ativo' : 'Inativo'}
                      </button>
                    </td>
                    <td className="py-3.5 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEditModal(rule)}
                        className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-all"
                        title="Editar Regra"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteRule(rule.id)}
                        className="p-1.5 rounded-lg hover:bg-red-500/10 text-slate-400 hover:text-red-600 transition-all"
                        title="Remover Regra"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    Nenhuma taxa de entrega encontrada para os critérios selecionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Rule Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <Truck className="w-5 h-5 text-[#FF6B00]" />
              <span>{editingRate ? 'Editar Regra de Taxa' : 'Nova Regra de Taxa de Entrega'}</span>
            </h3>

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Província</label>
                <select
                  value={formProvincia}
                  onChange={(e) => setFormProvincia(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold"
                >
                  {PROVINCIAS_ANGOLA.map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Município ou Zona Específica
                </label>
                <input
                  type="text"
                  required
                  value={formMunicipio}
                  onChange={(e) => setFormMunicipio(e.target.value)}
                  placeholder="Ex: Talatona, Lobito, Cacuaco ou 'Todos'"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Custo Normal (Kz)</label>
                  <input
                    type="number"
                    required
                    value={formCusto}
                    onChange={(e) => setFormCusto(e.target.value)}
                    placeholder="3000"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-[#FF6B00]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Prazo Estimado</label>
                  <input
                    type="text"
                    required
                    value={formPrazo}
                    onChange={(e) => setFormPrazo(e.target.value)}
                    placeholder="Ex: 1-2 dias úteis"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold"
                  />
                </div>
              </div>

              {/* Express Option Toggle */}
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-blue-500" />
                    <span>Disponibilizar Envio Express (Mesmo dia / Urgente)</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={formExpress}
                    onChange={(e) => setFormExpress(e.target.checked)}
                    className="rounded text-blue-600 focus:ring-blue-600 w-4 h-4"
                  />
                </label>

                {formExpress && (
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Custo Express (Kz)</label>
                    <input
                      type="number"
                      value={formCustoExpress}
                      onChange={(e) => setFormCustoExpress(e.target.value)}
                      placeholder="5000"
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold text-blue-500"
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold text-slate-600 dark:text-slate-300"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#FF6B00] text-white font-bold shadow-md shadow-[#FF6B00]/20"
                >
                  Guardar Regra
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
