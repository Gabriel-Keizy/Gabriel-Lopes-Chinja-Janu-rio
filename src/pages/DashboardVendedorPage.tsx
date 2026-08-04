import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { VendorOrderManager } from '../components/orders/VendorOrderManager';
import { VendorProfileEditor } from '../components/vendor/VendorProfileEditor';
import { VendorSalesChart } from '../components/vendor/VendorSalesChart';
import { VendorDeliveryRatesManager } from '../components/vendor/VendorDeliveryRatesManager';
import { VendorEmailCampaignManager } from '../components/vendor/VendorEmailCampaignManager';
import { Store, PlusCircle, PackageCheck, DollarSign, ShoppingBag, CheckCircle, TrendingUp, Tag, Plus, Package, ExternalLink, Sparkles, Truck, Mail } from 'lucide-react';
import { motion } from 'motion/react';

interface Props {
  onNavigate: (path: string) => void;
}

export const DashboardVendedorPage: React.FC<Props> = ({ onNavigate }) => {
  const { user, addToast } = useAuth();

  const [activeTab, setActiveTab] = useState<'produtos' | 'encomendas' | 'taxas_entrega' | 'email_marketing' | 'loja'>('encomendas');
  const [showAddProductModal, setShowAddProductModal] = useState(false);

  // Form states for new product
  const [prodNome, setProdNome] = useState('');
  const [prodPreco, setProdPreco] = useState('');
  const [prodCategoria, setProdCategoria] = useState('Electrónica');

  const [produtos, setProdutos] = useState([
    { id: 'prd-1', nome: 'Smartphone Zunga Phone X1', preco: '185.000 Kz', stock: 12, vendas: 45, foto: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&q=80&w=250' },
    { id: 'prd-2', nome: 'Auscultadores Bluetooth Pro', preco: '35.000 Kz', stock: 24, vendas: 89, foto: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=250' }
  ]);

  const [encomendas, setEncomendas] = useState([
    { id: 'ENC-2041', cliente: 'Manuel Afonso', produto: 'Smartphone Zunga Phone X1', total: '185.000 Kz', data: 'Hoje às 11:20', estado: 'Pendente Envio' },
    { id: 'ENC-1980', cliente: 'Maria Francisca', produto: 'Auscultadores Bluetooth Pro', total: '35.000 Kz', data: 'Ontem', estado: 'Enviado' }
  ]);

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodNome || !prodPreco) {
      addToast('error', 'Campos Obrigatórios', 'Preencha o nome e o preço do produto.');
      return;
    }

    const newProd = {
      id: 'prd-' + Date.now(),
      nome: prodNome,
      preco: prodPreco.includes('Kz') ? prodPreco : `${prodPreco} Kz`,
      stock: 10,
      vendas: 0,
      foto: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=250'
    };

    setProdutos([newProd, ...produtos]);
    setShowAddProductModal(false);
    setProdNome('');
    setProdPreco('');
    addToast('success', 'Produto Publicado!', `${prodNome} adicionado ao catálogo do ZUNGA.`);
  };

  const markShipped = (id: string) => {
    setEncomendas(prev => prev.map(e => e.id === id ? { ...e, estado: 'Enviado' } : e));
    addToast('success', 'Estado Atualizado', `Encomenda ${id} marcada como ENVIADA.`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Vendor Hero Card */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white p-8 rounded-3xl border border-slate-800 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
      >
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF6B00]/20 text-[#FF6B00] text-xs font-bold uppercase tracking-wider">
            <Store className="w-3.5 h-3.5" /> Painel do Vendedor
          </div>
          <h1 className="text-3xl font-black">
            {user?.nome_loja || `Loja de ${user?.nome}`}
          </h1>
          <p className="text-xs text-slate-300 max-w-xl">
            Gira os seus produtos, acompanhe encomendas recebidas e aumente o seu volume de vendas no ZUNGA.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => onNavigate('/loja/istore-luanda')}
            className="px-5 py-3 rounded-2xl font-bold text-xs bg-white/10 hover:bg-white/20 text-white backdrop-blur-md border border-white/20 transition-all flex items-center gap-2 shrink-0"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Ver Perfil Público</span>
          </button>

          <button
            onClick={() => setShowAddProductModal(true)}
            className="px-5 py-3 rounded-2xl font-bold text-xs bg-[#FF6B00] hover:bg-[#e05e00] text-white shadow-lg shadow-[#FF6B00]/30 transition-colors flex items-center gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            Inserir Novo Produto
          </button>
        </div>
      </motion.div>

      {/* Metrics Header */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-[#1E293B] p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400 font-bold uppercase">Total de Vendas</div>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">2.450.000 Kz</div>
          </div>
          <div className="p-3 bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 rounded-2xl">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E293B] p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400 font-bold uppercase">Produtos Ativos</div>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">{produtos.length}</div>
          </div>
          <div className="p-3 bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300 rounded-2xl">
            <Tag className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E293B] p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400 font-bold uppercase">Encomendas</div>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">{encomendas.length}</div>
          </div>
          <div className="p-3 bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 rounded-2xl">
            <PackageCheck className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Sales Performance Recharts Component */}
      <VendorSalesChart />

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('encomendas')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
            activeTab === 'encomendas'
              ? 'bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Gerir Encomendas ({encomendas.length})
        </button>

        <button
          onClick={() => setActiveTab('produtos')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
            activeTab === 'produtos'
              ? 'bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Meus Produtos ({produtos.length})
        </button>

        <button
          onClick={() => setActiveTab('taxas_entrega')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
            activeTab === 'taxas_entrega'
              ? 'bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Truck className="w-4 h-4 text-[#FF6B00]" />
          <span>Taxas de Entrega & Envios</span>
        </button>

        <button
          onClick={() => setActiveTab('email_marketing')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
            activeTab === 'email_marketing'
              ? 'bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Mail className="w-4 h-4 text-purple-400" />
          <span>Email Marketing & Newsletters</span>
        </button>

        <button
          onClick={() => setActiveTab('loja')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
            activeTab === 'loja'
              ? 'bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Customizar Perfil Público da Loja</span>
        </button>
      </div>

      {/* Products Tab */}
      {activeTab === 'produtos' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {produtos.map((p) => (
            <div key={p.id} className="bg-white dark:bg-[#1E293B] rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md overflow-hidden p-5 flex items-center gap-4">
              <img src={p.foto} alt={p.nome} className="w-20 h-20 rounded-2xl object-cover shrink-0" />
              <div className="space-y-1">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white leading-tight">{p.nome}</h3>
                <div className="text-sm font-black text-[#FF6B00]">{p.preco}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Stock: <strong>{p.stock} un.</strong> • Vendas: <strong>{p.vendas}</strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Orders Tab */}
      {activeTab === 'encomendas' && (
        <VendorOrderManager 
          storeId="st-1" 
          storeName={user?.nome_loja || "Electrónica Zunga"} 
          onNavigate={onNavigate} 
        />
      )}

      {/* Delivery Rates Tab */}
      {activeTab === 'taxas_entrega' && (
        <VendorDeliveryRatesManager />
      )}

      {/* Email Marketing & Newsletters Tab */}
      {activeTab === 'email_marketing' && (
        <VendorEmailCampaignManager />
      )}

      {/* Public Profile Editor Tab */}
      {activeTab === 'loja' && (
        <VendorProfileEditor onNavigate={onNavigate} />
      )}

      {/* Add Product Modal */}
      {showAddProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl max-w-md w-full space-y-4 border border-slate-200 dark:border-slate-800 shadow-2xl">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Inserir Novo Produto no ZUNGA</h3>
            
            <form onSubmit={handleCreateProduct} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Nome do Produto</label>
                <input
                  type="text"
                  required
                  value={prodNome}
                  onChange={(e) => setProdNome(e.target.value)}
                  placeholder="Ex: Smartwatch Zunga Fit 2"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Preço (Kz)</label>
                <input
                  type="text"
                  required
                  value={prodPreco}
                  onChange={(e) => setProdPreco(e.target.value)}
                  placeholder="Ex: 45.000 Kz"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddProductModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-200 dark:bg-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#FF6B00] text-white"
                >
                  Publicar Produto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
