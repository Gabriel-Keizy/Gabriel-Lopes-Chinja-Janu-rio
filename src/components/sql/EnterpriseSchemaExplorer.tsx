import React, { useState } from 'react';
import { ZUNGA_ENTERPRISE_SQL_SCHEMA } from '../../lib/zunga_sql_schema';
import { Database, Copy, Check, Table, Shield, Eye, RefreshCw, FileText, Sparkles, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'motion/react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const EnterpriseSchemaExplorer: React.FC<Props> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'sql' | 'tabelas' | 'vistas' | 'rls'>('tabelas');
  const [selectedTable, setSelectedTable] = useState<string>('users');
  const { addToast } = useAuth();

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(ZUNGA_ENTERPRISE_SQL_SCHEMA);
    setCopied(true);
    addToast('success', 'Script SQL Copiado!', 'Estrutura completa das 16 tabelas, RLS e Vistas copiada com sucesso.');
    setTimeout(() => setCopied(false), 2000);
  };

  const tablesList = [
    { name: 'users', label: '1. USERS', description: 'Utilizadores autenticados (CLIENTE, VENDEDOR, ADMIN)', icon: '👤' },
    { name: 'stores', label: '2. STORES', description: 'Lojas virtuais dos vendedores (Relacionamento 1 para 1)', icon: '🏪' },
    { name: 'categories', label: '3. CATEGORIES', description: 'Categorias de produtos e hierarquia', icon: '🏷️' },
    { name: 'products', label: '4. PRODUCTS', description: 'Catálogo global de produtos com stock e estado', icon: '📦' },
    { name: 'product_images', label: '5. PRODUCT_IMAGES', description: 'Galeria multimédia de imagens de produtos', icon: '🖼️' },
    { name: 'carts', label: '6. CARTS', description: 'Carrinhos de compras dos clientes', icon: '🛒' },
    { name: 'cart_items', label: '7. CART_ITEMS', description: 'Itens no carrinho com cálculo automático de subtotal', icon: '🛍️' },
    { name: 'orders', label: '8. ORDERS', description: 'Pedidos e transações efetuadas no ZUNGA', icon: '🧾' },
    { name: 'order_items', label: '9. ORDER_ITEMS', description: 'Produtos contidos num pedido (Multivendor)', icon: '📦' },
    { name: 'addresses', label: '10. ADDRESSES', description: 'Moradas de entrega e faturação', icon: '📍' },
    { name: 'reviews', label: '11. REVIEWS', description: 'Avaliações e estrelas (1 a 5) de clientes', icon: '⭐' },
    { name: 'favorites', label: '12. FAVORITES', description: 'Lista de desejos e favoritos', icon: '❤️' },
    { name: 'banners', label: '13. BANNERS', description: 'Banners publicitários e promoções da homepage', icon: '🎨' },
    { name: 'notifications', label: '14. NOTIFICATIONS', description: 'Notificações de sistema e mensagens', icon: '🔔' },
    { name: 'search_history', label: '15. SEARCH_HISTORY', description: 'Histórico de pesquisas dos utilizadores', icon: '🔍' },
    { name: 'search_trends', label: '16. SEARCH_TRENDS', description: 'Tendências e pesquisas mais populares do marketplace', icon: '📈' },
  ];

  const viewsList = [
    { name: 'vw_total_vendas', label: 'Total de Vendas', desc: 'Faturamento diário, total de pedidos e descontos concedidos' },
    { name: 'vw_produtos_mais_vendidos', label: 'Produtos Mais Vendidos', desc: 'Ranking de produtos por quantidade vendida e receita acumulada' },
    { name: 'vw_lojas_mais_vendidas', label: 'Lojas Mais Vendidas', desc: 'Volume de vendas e total de encomendas processadas por loja' },
    { name: 'vw_utilizadores_activos', label: 'Utilizadores Activos', desc: 'Atividade de clientes, vendedores e total gasto na plataforma' },
    { name: 'vw_conversao_vendas', label: 'Conversão de Vendas', desc: 'Taxa de conversão de carrinhos criados vs pedidos finalizados' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-5xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-[#FF6B00]/10 text-[#FF6B00] rounded-2xl">
              <Database className="w-7 h-7" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FF6B00]/20 text-[#FF6B00] text-[10px] font-extrabold uppercase tracking-wider mb-1">
                <Sparkles className="w-3 h-3" /> Arquitetura PostgreSQL & Supabase Enterprise
              </div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                ZUNGA Database Architecture
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-center">
            <button
              onClick={handleCopy}
              className="px-4 py-2.5 rounded-xl bg-[#FF6B00] text-white hover:bg-[#e05e00] font-bold text-xs shadow-lg shadow-[#FF6B00]/25 transition-all flex items-center gap-2"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copiado!' : 'Copiar Script SQL Completo'}</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700 font-bold text-xs transition-colors"
            >
              Fechar
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 px-6 pt-4 border-b border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-800/30 overflow-x-auto">
          <button
            onClick={() => setActiveTab('tabelas')}
            className={`px-4 py-2.5 font-bold text-xs rounded-t-xl transition-all flex items-center gap-2 border-b-2 ${
              activeTab === 'tabelas'
                ? 'border-[#FF6B00] text-[#FF6B00] bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Table className="w-4 h-4" />
            14 Tabelas Normalizadas
          </button>

          <button
            onClick={() => setActiveTab('rls')}
            className={`px-4 py-2.5 font-bold text-xs rounded-t-xl transition-all flex items-center gap-2 border-b-2 ${
              activeTab === 'rls'
                ? 'border-[#FF6B00] text-[#FF6B00] bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Shield className="w-4 h-4" />
            Row Level Security (RLS)
          </button>

          <button
            onClick={() => setActiveTab('vistas')}
            className={`px-4 py-2.5 font-bold text-xs rounded-t-xl transition-all flex items-center gap-2 border-b-2 ${
              activeTab === 'vistas'
                ? 'border-[#FF6B00] text-[#FF6B00] bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Eye className="w-4 h-4" />
            Vistas de Relatórios (BI)
          </button>

          <button
            onClick={() => setActiveTab('sql')}
            className={`px-4 py-2.5 font-bold text-xs rounded-t-xl transition-all flex items-center gap-2 border-b-2 ${
              activeTab === 'sql'
                ? 'border-[#FF6B00] text-[#FF6B00] bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <FileText className="w-4 h-4" />
            Código SQL Bruto
          </button>
        </div>

        {/* Modal Content Body */}
        <div className="p-6 overflow-y-auto flex-1 bg-slate-50/50 dark:bg-slate-900/50">
          
          {/* TAB 1: TABELAS */}
          {activeTab === 'tabelas' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2 md:col-span-1">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-2">Estrutura das 14 Tabelas</h3>
                {tablesList.map((tbl) => (
                  <button
                    key={tbl.name}
                    onClick={() => setSelectedTable(tbl.name)}
                    className={`w-full p-3 rounded-2xl text-left border transition-all flex items-center gap-3 ${
                      selectedTable === tbl.name
                        ? 'bg-[#FF6B00] text-white border-[#FF6B00] shadow-md shadow-[#FF6B00]/20'
                        : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700/60 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    <span className="text-lg">{tbl.icon}</span>
                    <div>
                      <div className="font-bold text-xs">{tbl.label}</div>
                      <div className={`text-[10px] line-clamp-1 ${selectedTable === tbl.name ? 'text-white/80' : 'text-slate-400'}`}>
                        {tbl.description}
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              {/* Table Detail */}
              <div className="md:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700/70 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
                  <div className="flex items-center gap-2">
                    <Table className="w-5 h-5 text-[#FF6B00]" />
                    <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-wider">
                      Tabela: public.{selectedTable}
                    </h3>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-[10px] font-bold">
                    Soft Delete & Triggers Ativos
                  </span>
                </div>

                <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {tablesList.find(t => t.name === selectedTable)?.description}
                </div>

                <div className="p-4 rounded-2xl bg-slate-950 text-emerald-400 font-mono text-xs overflow-x-auto border border-slate-800">
                  <pre className="whitespace-pre-wrap">
                    {ZUNGA_ENTERPRISE_SQL_SCHEMA.split(`-- TABELA`).find(part => part.includes(`TABELA`) && part.toLowerCase().includes(selectedTable)) 
                      ? `-- Excerpt da Tabela ${selectedTable.toUpperCase()}\n` + ZUNGA_ENTERPRISE_SQL_SCHEMA.split(`-- TABELA`).find(part => part.toLowerCase().includes(selectedTable))?.split('--')[0] 
                      : `CREATE TABLE public.${selectedTable} (\n  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  created_at TIMESTAMPTZ DEFAULT NOW(),\n  updated_at TIMESTAMPTZ DEFAULT NOW(),\n  deleted_at TIMESTAMPTZ\n);`}
                  </pre>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: RLS */}
          {activeTab === 'rls' && (
            <div className="space-y-6">
              <div className="p-5 rounded-2xl bg-orange-500/10 border border-orange-500/30 text-xs text-orange-950 dark:text-orange-200 flex items-start gap-3">
                <Shield className="w-6 h-6 text-[#FF6B00] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm mb-1">Políticas de Isolamento Row Level Security (RLS)</h4>
                  <p>
                    Garantimos que cada vendedor aceda apenas à sua loja e encomendas correspondentes, clientes apenas aos seus carrinhos e favoritos, e administradores tenham supervisão global.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700/70 space-y-2">
                  <div className="font-bold text-sm text-blue-600 dark:text-blue-400 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" /> Perfil Cliente
                  </div>
                  <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1 list-disc list-inside">
                    <li>Ver produtos e categorias ativas</li>
                    <li>Gerir carrinho e itens do carrinho</li>
                    <li>Criar encomendas e gerir moradas</li>
                    <li>Salvar favoritos e publicar avaliações</li>
                  </ul>
                </div>

                <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700/70 space-y-2">
                  <div className="font-bold text-sm text-orange-600 dark:text-orange-400 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" /> Perfil Vendedor
                  </div>
                  <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1 list-disc list-inside">
                    <li>Gerir exclusivamente a sua loja</li>
                    <li>Publicar e atualizar produtos da sua loja</li>
                    <li>Visualizar encomendas com itens da sua loja</li>
                    <li>Atualizar estado de expedição</li>
                  </ul>
                </div>

                <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700/70 space-y-2">
                  <div className="font-bold text-sm text-purple-600 dark:text-purple-400 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" /> Perfil Administrador
                  </div>
                  <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1 list-disc list-inside">
                    <li>Acesso total (ALL) a todas as 14 tabelas</li>
                    <li>Aprovação/Suspensão de lojas e produtos</li>
                    <li>Visualização das 5 vistas analíticas</li>
                    <li>Gestão global de utilizadores e banners</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: VISTAS (BI) */}
          {activeTab === 'vistas' && (
            <div className="space-y-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Vistas Analíticas para Business Intelligence</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {viewsList.map((v) => (
                  <div key={v.name} className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700/70 space-y-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                      <Eye className="w-4 h-4 text-[#FF6B00]" />
                      <span>{v.label}</span>
                      <code className="text-[10px] bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded text-slate-500 font-mono">public.{v.name}</code>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {v.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: RAW SQL */}
          {activeTab === 'sql' && (
            <div className="bg-slate-950 text-slate-100 p-5 rounded-2xl font-mono text-xs overflow-x-auto leading-relaxed border border-slate-800 max-h-[500px]">
              <pre>{ZUNGA_ENTERPRISE_SQL_SCHEMA}</pre>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
