import React, { useState, useEffect } from 'react';
import { useCatalog } from '../context/CatalogContext';
import { SearchFilterState } from '../types/catalog';
import { SearchFiltersSidebar } from '../components/search/SearchFiltersSidebar';
import { ProductCard } from '../components/search/ProductCard';
import { Breadcrumbs } from '../components/navigation/Breadcrumbs';
import { SEOMetaTags } from '../components/common/SEOMetaTags';
import { 
  Search, 
  Sliders, 
  Grid, 
  List, 
  Sparkles, 
  AlertCircle, 
  RotateCcw, 
  Filter,
  X,
  ChevronDown
} from 'lucide-react';

interface SearchResultsPageProps {
  onNavigate: (path: string) => void;
}

export const SearchResultsPage: React.FC<SearchResultsPageProps> = ({ onNavigate }) => {
  const { getFilteredProducts, products } = useCatalog();

  // Parse URL search params
  const getInitialParams = (): SearchFilterState => {
    const urlParams = new URLSearchParams(window.location.search);
    return {
      query: urlParams.get('q') || '',
      categoryId: urlParams.get('categoria') || 'todas',
      subcategoryId: urlParams.get('subcategoria') || 'todas',
      storeId: urlParams.get('loja') || 'todas',
      marca: urlParams.get('marca') || 'todas',
      minPrice: urlParams.get('minPreco') ? Number(urlParams.get('minPreco')) : null,
      maxPrice: urlParams.get('maxPreco') ? Number(urlParams.get('maxPreco')) : null,
      estadoItem: urlParams.get('estado') || 'TODOS',
      apenasPromocao: urlParams.get('promo') === 'true',
      emEstoque: urlParams.get('estoque') === 'true',
      minRating: urlParams.get('rating') ? Number(urlParams.get('rating')) : 0,
      provincia: urlParams.get('provincia') || 'todas',
      cidade: urlParams.get('cidade') || 'todas',
      sortBy: (urlParams.get('ordem') as any) || 'relevancia'
    };
  };

  const [filters, setFilters] = useState<SearchFilterState>(getInitialParams);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Sync state when URL search string changes
  useEffect(() => {
    setFilters(getInitialParams());
  }, [window.location.search]);

  // Compute filtered result
  const { products: resultProducts, totalCount } = getFilteredProducts(filters);

  // Sponsored products subset
  const sponsoredProducts = resultProducts.filter(p => p.patrocinado).slice(0, 2);

  const handleFilterChange = (newFilters: SearchFilterState) => {
    setFilters(newFilters);

    // Update browser URL query params without reloading
    const params = new URLSearchParams();
    if (newFilters.query) params.set('q', newFilters.query);
    if (newFilters.categoryId !== 'todas') params.set('categoria', newFilters.categoryId);
    if (newFilters.subcategoryId !== 'todas') params.set('subcategoria', newFilters.subcategoryId);
    if (newFilters.marca !== 'todas') params.set('marca', newFilters.marca);
    if (newFilters.storeId !== 'todas') params.set('loja', newFilters.storeId);
    if (newFilters.provincia !== 'todas') params.set('provincia', newFilters.provincia);
    if (newFilters.minPrice) params.set('minPreco', newFilters.minPrice.toString());
    if (newFilters.maxPrice) params.set('maxPreco', newFilters.maxPrice.toString());
    if (newFilters.estadoItem !== 'TODOS') params.set('estado', newFilters.estadoItem);
    if (newFilters.apenasPromocao) params.set('promo', 'true');
    if (newFilters.emEstoque) params.set('estoque', 'true');
    if (newFilters.sortBy !== 'relevancia') params.set('ordem', newFilters.sortBy);

    const newRelativePathQuery = window.location.pathname + '?' + params.toString();
    window.history.pushState(null, '', newRelativePathQuery);
  };

  const handleResetFilters = () => {
    const emptyFilters: SearchFilterState = {
      query: '',
      categoryId: 'todas',
      subcategoryId: 'todas',
      storeId: 'todas',
      marca: 'todas',
      minPrice: null,
      maxPrice: null,
      estadoItem: 'TODOS',
      apenasPromocao: false,
      emEstoque: false,
      minRating: 0,
      provincia: 'todas',
      cidade: 'todas',
      sortBy: 'relevancia'
    };
    handleFilterChange(emptyFilters);
  };

  const seoTitle = filters.query 
    ? `Resultados de pesquisa para "${filters.query}" em Angola` 
    : 'Pesquisa de Produtos e Marcas';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <SEOMetaTags
        title={seoTitle}
        description={`Encontre ${totalCount} produtos em Angola. Entrega garantida e melhores preços no ZUNGA Marketplace.`}
      />

      {/* Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: 'Pesquisa', path: '/pesquisa' },
          ...(filters.query ? [{ label: filters.query }] : [])
        ]}
        onNavigate={onNavigate}
      />

      {/* Main Results Title & Top Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-[#1E293B] p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-md">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            {filters.query ? (
              <span>
                Resultados para <span className="text-[#FF6B00]">"{filters.query}"</span>
              </span>
            ) : (
              <span>Catálogo Geral de Produtos</span>
            )}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Encontrados <strong className="text-slate-900 dark:text-white">{totalCount}</strong> produtos no ZUNGA Angola
          </p>
        </div>

        {/* Sorting & Layout Toggles */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Mobile Filter Trigger Button */}
          <button
            onClick={() => setIsMobileFilterOpen(true)}
            className="lg:hidden px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center gap-2 border border-slate-200 dark:border-slate-700"
          >
            <Filter className="w-4 h-4 text-[#FF6B00]" />
            <span>Filtros ({Object.values(filters).filter(v => v && v !== 'todas' && v !== 'TODOS' && v !== false && v !== 0).length})</span>
          </button>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 px-3 py-1.5 rounded-2xl">
            <span className="text-xs font-bold text-slate-400 hidden sm:inline">Ordenar:</span>
            <select
              value={filters.sortBy}
              onChange={(e) => handleFilterChange({ ...filters, sortBy: e.target.value as any })}
              className="bg-transparent text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer py-1"
            >
              <option value="relevancia">Mais Relevantes</option>
              <option value="recentes">Mais Recentes</option>
              <option value="mais_vendidos">Mais Vendidos</option>
              <option value="maior_avaliacao">Maior Avaliação</option>
              <option value="menor_preco">Menor Preço</option>
              <option value="maior_preco">Maior Preço</option>
              <option value="maior_desconto">Maior Desconto %</option>
            </select>
          </div>

          {/* Grid vs List View Toggle */}
          <div className="hidden sm:flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-xl transition-all ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-slate-700 text-[#FF6B00] shadow-sm'
                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
              title="Grelha de Produtos"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-xl transition-all ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-slate-700 text-[#FF6B00] shadow-sm'
                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
              title="Lista de Produtos"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid with Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Desktop Filter Sidebar */}
        <div className="hidden lg:block lg:col-span-1">
          <SearchFiltersSidebar
            filters={filters}
            onChange={handleFilterChange}
            onReset={handleResetFilters}
          />
        </div>

        {/* Mobile Filter Drawer Overlay */}
        {isMobileFilterOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-end">
            <div className="w-full max-w-xs bg-white dark:bg-[#1E293B] h-full p-4 overflow-y-auto shadow-2xl flex flex-col justify-between animate-in slide-in-from-right">
              <div>
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200 dark:border-slate-800">
                  <span className="font-bold text-sm text-slate-900 dark:text-white">Filtros de Pesquisa</span>
                  <button onClick={() => setIsMobileFilterOpen(false)} className="p-1 rounded-lg text-slate-400">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <SearchFiltersSidebar
                  filters={filters}
                  onChange={handleFilterChange}
                  onReset={handleResetFilters}
                />
              </div>
              <button
                onClick={() => setIsMobileFilterOpen(false)}
                className="w-full py-3 mt-4 rounded-2xl bg-[#FF6B00] text-white font-bold text-xs"
              >
                Aplicar Filtros ({totalCount} resultados)
              </button>
            </div>
          </div>
        )}

        {/* Product Results Grid */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Sponsored Section Header if available */}
          {sponsoredProducts.length > 0 && (
            <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-3xl flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span className="text-xs font-bold text-amber-900 dark:text-amber-300">
                  Produtos Patrocinados e em Destaque
                </span>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                Anúncio ZUNGA
              </span>
            </div>
          )}

          {/* Results Grid / List */}
          {resultProducts.length > 0 ? (
            <div
              className={
                viewMode === 'grid'
                  ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6'
                  : 'space-y-4'
              }
            >
              {resultProducts.map(product => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          ) : (
            /* Empty Search Fallback */
            <div className="bg-white dark:bg-[#1E293B] p-12 rounded-3xl border border-slate-200/80 dark:border-slate-800 text-center space-y-6">
              <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
                <AlertCircle className="w-8 h-8 text-[#FF6B00]" />
              </div>

              <div className="space-y-2 max-w-md mx-auto">
                <h3 className="text-xl font-black text-slate-900 dark:text-white">
                  Nenhum produto encontrado
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Não encontramos resultados para os filtros selecionados. Tente ajustar os termos ou remover os filtros de preço/marca.
                </p>
              </div>

              <div className="flex justify-center gap-3">
                <button
                  onClick={handleResetFilters}
                  className="px-6 py-3 rounded-2xl bg-[#FF6B00] text-white font-bold text-xs shadow-lg shadow-[#FF6B00]/25 flex items-center gap-2 mx-auto hover:bg-[#e05e00] transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Limpar Todos os Filtros</span>
                </button>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
