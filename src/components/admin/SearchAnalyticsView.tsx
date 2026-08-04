import React from 'react';
import { useCatalog } from '../../context/CatalogContext';
import { 
  BarChart3, 
  Search, 
  TrendingUp, 
  AlertTriangle, 
  Eye, 
  ShoppingBag, 
  Layers, 
  ArrowUpRight,
  Sparkles
} from 'lucide-react';

export const SearchAnalyticsView: React.FC = () => {
  const { analytics } = useCatalog();

  return (
    <div className="space-y-6">
      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#1E293B] p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-md space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pesquisas Hoje</span>
            <div className="p-2 rounded-xl bg-orange-100 dark:bg-orange-950 text-[#FF6B00]">
              <Search className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {analytics.totalPesquisasHoje.toLocaleString('pt-AO')}
          </div>
          <p className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
            <ArrowUpRight className="w-3.5 h-3.5" /> +24% em relação a ontem
          </p>
        </div>

        <div className="bg-white dark:bg-[#1E293B] p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-md space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Taxa de Conversão</span>
            <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {analytics.taxaConversaoPesquisa}%
          </div>
          <p className="text-[11px] text-slate-500 font-medium">
            Pesquisas resultando em compra
          </p>
        </div>

        <div className="bg-white dark:bg-[#1E293B] p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-md space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pesquisas s/ Resultado</span>
            <div className="p-2 rounded-xl bg-red-100 dark:bg-red-950 text-red-600">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {analytics.pesquisasSemResultado.reduce((a, b) => a + b.count, 0)}
          </div>
          <p className="text-[11px] text-red-500 font-bold">
            Oportunidades de catálogo
          </p>
        </div>

        <div className="bg-white dark:bg-[#1E293B] p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-md space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Categorias Ativas</span>
            <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {analytics.categoriasMaisVisitadas.length}
          </div>
          <p className="text-[11px] text-slate-500 font-medium">
            Categorias do Marketplace
          </p>
        </div>
      </div>

      {/* Main Analytics Grids */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* 1. Top Search Terms */}
        <div className="bg-white dark:bg-[#1E293B] p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-lg space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-black text-base text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#FF6B00]" />
              <span>Termos Mais Pesquisados</span>
            </h3>
            <span className="text-xs font-bold text-slate-400">Total Buscas</span>
          </div>

          <div className="space-y-3">
            {analytics.termosMaisPesquisados.map((item, idx) => (
              <div key={item.termo} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-800 dark:text-slate-200 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 text-[10px] flex items-center justify-center font-bold">
                      {idx + 1}
                    </span>
                    {item.termo}
                  </span>
                  <span className="text-[#FF6B00]">{item.count} buscas</span>
                </div>
                {/* Visual Bar */}
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-[#FF6B00] h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, (item.count / (analytics.termosMaisPesquisados[0]?.count || 1)) * 100)}%`
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Zero Results Search Terms (Opportunities) */}
        <div className="bg-white dark:bg-[#1E293B] p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-lg space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-black text-base text-slate-900 dark:text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              <span>Pesquisas Sem Resultados (Demanda)</span>
            </h3>
            <span className="text-xs font-bold text-red-500">Adicionar Produtos</span>
          </div>

          <div className="space-y-2">
            {analytics.pesquisasSemResultado.map((item) => (
              <div
                key={item.termo}
                className="flex items-center justify-between p-3 rounded-2xl bg-red-50/50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/40 text-xs"
              >
                <div>
                  <div className="font-bold text-slate-900 dark:text-slate-100">{item.termo}</div>
                  <div className="text-[10px] text-slate-400">{item.data}</div>
                </div>
                <div className="text-right">
                  <span className="px-2.5 py-1 rounded-full bg-red-100 dark:bg-red-900/60 text-red-700 dark:text-red-300 font-bold text-[11px]">
                    {item.count} pesquisas sem produto
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Most Visited Categories */}
        <div className="bg-white dark:bg-[#1E293B] p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-lg space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-black text-base text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-blue-500" />
              <span>Categorias Mais Visitadas</span>
            </h3>
            <span className="text-xs font-bold text-slate-400">Total Acessos</span>
          </div>

          <div className="space-y-3">
            {analytics.categoriasMaisVisitadas.map((cat) => (
              <div key={cat.id} className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-xs font-bold">
                <span className="text-slate-800 dark:text-slate-200">{cat.nome}</span>
                <span className="text-blue-600 dark:text-blue-400 font-black">{cat.acessos} visitas</span>
              </div>
            ))}
          </div>
        </div>

        {/* 4. Most Searched / Viewed Products */}
        <div className="bg-white dark:bg-[#1E293B] p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-lg space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-black text-base text-slate-900 dark:text-white flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-purple-500" />
              <span>Produtos Mais Procurados</span>
            </h3>
            <span className="text-xs font-bold text-slate-400">Popularidade</span>
          </div>

          <div className="space-y-3">
            {analytics.produtosMaisProcurados.map((prod) => (
              <div key={prod.id} className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-xs font-bold">
                <span className="text-slate-800 dark:text-slate-200 truncate max-w-[220px]">{prod.nome}</span>
                <span className="text-purple-600 dark:text-purple-400 font-black">{prod.buscas} pontos</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
