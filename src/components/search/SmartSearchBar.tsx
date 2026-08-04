import React, { useState, useRef, useEffect } from 'react';
import { useCatalog } from '../../context/CatalogContext';
import { renderCategoryIcon } from '../../utils/iconHelper';
import { 
  Search, 
  X, 
  Clock, 
  TrendingUp, 
  ShoppingBag, 
  Store, 
  Tag, 
  ChevronDown, 
  ArrowRight,
  Sparkles,
  Trash2
} from 'lucide-react';

interface SmartSearchBarProps {
  onNavigate: (path: string) => void;
  initialQuery?: string;
  initialCategory?: string;
  compact?: boolean;
}

export const SmartSearchBar: React.FC<SmartSearchBarProps> = ({
  onNavigate,
  initialQuery = '',
  initialCategory = 'todas',
  compact = false
}) => {
  const { 
    categories, 
    products, 
    stores, 
    searchHistory, 
    searchTrends, 
    recordSearchQuery, 
    clearSearchHistory 
  } = useCatalog();

  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  // Click outside to close suggestion overlay
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const cleanQuery = query.trim().toLowerCase();

  // Instant Filtered Suggestions
  const matchedProducts = cleanQuery
    ? products.filter(p => 
        p.nome.toLowerCase().includes(cleanQuery) || 
        p.marca.toLowerCase().includes(cleanQuery) ||
        p.sku.toLowerCase().includes(cleanQuery)
      ).slice(0, 4)
    : [];

  const matchedCategories = cleanQuery
    ? categories.filter(c => 
        c.nome.toLowerCase().includes(cleanQuery) || 
        c.slug.includes(cleanQuery)
      ).slice(0, 3)
    : [];

  const matchedStores = cleanQuery
    ? stores.filter(s => 
        s.nome_loja.toLowerCase().includes(cleanQuery) || 
        s.provincia.toLowerCase().includes(cleanQuery)
      ).slice(0, 2)
    : [];

  // Extract unique brands
  const allBrands: string[] = Array.from(new Set(products.map(p => p.marca)));
  const matchedBrands: string[] = cleanQuery
    ? allBrands.filter((b: string) => typeof b === 'string' && b.toLowerCase().includes(cleanQuery)).slice(0, 3)
    : [];

  const handleSearchSubmit = (e?: React.FormEvent, overrideTerm?: string) => {
    if (e) e.preventDefault();
    const termToSearch = overrideTerm !== undefined ? overrideTerm : query;
    const finalTerm = termToSearch.trim();

    if (!finalTerm && selectedCategory === 'todas') return;

    // Filter products to see count
    const matchesCount = products.filter(p => 
      !finalTerm || p.nome.toLowerCase().includes(finalTerm.toLowerCase())
    ).length;

    recordSearchQuery(finalTerm, matchesCount);
    setIsOpen(false);

    const params = new URLSearchParams();
    if (finalTerm) params.set('q', finalTerm);
    if (selectedCategory && selectedCategory !== 'todas') params.set('categoria', selectedCategory);

    onNavigate(`/pesquisa?${params.toString()}`);
  };

  const handleSelectProduct = (productSlug: string) => {
    setIsOpen(false);
    onNavigate(`/produto/${productSlug}`);
  };

  const handleSelectCategory = (categorySlug: string) => {
    setIsOpen(false);
    onNavigate(`/categoria/${categorySlug}`);
  };

  const handleSelectStore = (storeSlug: string) => {
    setIsOpen(false);
    onNavigate(`/loja/${storeSlug}`);
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl mx-auto">
      <form
        onSubmit={handleSearchSubmit}
        className="flex items-center bg-white dark:bg-[#1E293B] rounded-2xl border-2 border-slate-200 dark:border-slate-700/80 focus-within:border-[#FF6B00] dark:focus-within:border-[#FF6B00] shadow-md hover:shadow-lg transition-all overflow-hidden"
      >
        {/* Category Selector Dropdown inside Search Bar */}
        <div className="hidden md:flex items-center pl-3 border-r border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/80">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-transparent text-xs font-bold text-slate-700 dark:text-slate-300 py-3 pr-6 pl-1 focus:outline-none cursor-pointer appearance-none truncate max-w-[130px]"
          >
            <option value="todas">Todas Categorias</option>
            {categories.filter(c => c.activo).map(cat => (
              <option key={cat.id} value={cat.slug} className="text-slate-900 bg-white dark:bg-slate-900">
                {cat.nome}
              </option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 pointer-events-none -ml-5 mr-2" />
        </div>

        {/* Search Input Field */}
        <div className="relative flex-1 flex items-center px-3">
          <Search className="w-4 h-4 text-slate-400 flex-shrink-0 mr-2" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            placeholder="Pesquisar iPhones, painéis solares, marcas, lojas..."
            className="w-full bg-transparent text-slate-900 dark:text-white text-xs font-medium placeholder-slate-400 focus:outline-none py-3.5"
          />

          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Submit Search Button */}
        <button
          type="submit"
          className="px-5 py-3.5 bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-xs transition-colors flex items-center gap-1.5 flex-shrink-0"
        >
          <Search className="w-4 h-4" />
          <span className="hidden sm:inline">Pesquisar</span>
        </button>
      </form>

      {/* Auto-Complete & Instant Suggestions Popup Overlay */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-[#1E293B] rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700/80 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
          
          {/* STATE A: When User is Typing Query */}
          {cleanQuery.length > 0 ? (
            <div className="p-4 space-y-4 max-h-[500px] overflow-y-auto">
              
              {/* Products Match */}
              {matchedProducts.length > 0 && (
                <div>
                  <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <ShoppingBag className="w-3.5 h-3.5 text-[#FF6B00]" />
                    <span>Produtos Encontrados</span>
                  </div>
                  <div className="space-y-1">
                    {matchedProducts.map(p => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleSelectProduct(p.slug)}
                        className="w-full flex items-center justify-between p-2 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left transition-colors group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={p.imagem_principal}
                            alt={p.nome}
                            className="w-10 h-10 rounded-xl object-cover flex-shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate group-hover:text-[#FF6B00] transition-colors">
                              {p.nome}
                            </div>
                            <div className="text-[10px] text-slate-400 flex items-center gap-2">
                              <span>{p.marca}</span>
                              <span>•</span>
                              <span>{p.provincia}</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-xs font-black text-[#FF6B00] ml-2 flex-shrink-0">
                          {(p.preco_promocional || p.preco).toLocaleString('pt-AO')} Kz
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Categories Match */}
              {matchedCategories.length > 0 && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-blue-500" />
                    <span>Categorias Relacionadas</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {matchedCategories.map(cat => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleSelectCategory(cat.slug)}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-[#FF6B00]/10 hover:text-[#FF6B00] dark:hover:text-[#FF6B00] text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                      >
                        {renderCategoryIcon(cat.icone, { className: "w-3.5 h-3.5" })}
                        <span>{cat.nome}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Brands Match */}
              {matchedBrands.length > 0 && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-purple-500" />
                    <span>Marcas</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {matchedBrands.map(marca => (
                      <button
                        key={marca}
                        type="button"
                        onClick={() => {
                          setIsOpen(false);
                          onNavigate(`/pesquisa?marca=${encodeURIComponent(String(marca))}`);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 hover:bg-purple-100 text-xs font-bold transition-colors"
                      >
                        {marca}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Stores Match */}
              {matchedStores.length > 0 && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Store className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Lojas Parceiras</span>
                  </div>
                  <div className="space-y-1">
                    {matchedStores.map(s => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => handleSelectStore(s.slug)}
                        className="w-full flex items-center justify-between p-2 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <img src={s.logo_url} alt={s.nome_loja} className="w-8 h-8 rounded-xl object-cover" />
                          <div>
                            <div className="text-xs font-bold text-slate-800 dark:text-slate-100">{s.nome_loja}</div>
                            <div className="text-[10px] text-slate-400">{s.provincia}, {s.cidade}</div>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400">
                          Loja Verificada
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick Submit Footer */}
              <button
                type="button"
                onClick={() => handleSearchSubmit(undefined, query)}
                className="w-full py-2.5 px-4 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-[#FF6B00] hover:text-white dark:hover:bg-[#FF6B00] text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center justify-between transition-colors mt-2"
              >
                <span>Ver todos os resultados para "{query}"</span>
                <ArrowRight className="w-4 h-4" />
              </button>

            </div>
          ) : (
            
            /* STATE B: Default View (History & Trends) */
            <div className="p-4 space-y-5">
              
              {/* User Search History */}
              {searchHistory.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#FF6B00]" />
                      <span>Pesquisas Recentes</span>
                    </div>
                    <button
                      type="button"
                      onClick={clearSearchHistory}
                      className="text-[11px] font-medium text-slate-400 hover:text-red-500 flex items-center gap-1 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Limpar</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {searchHistory.map(item => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setQuery(item.texto_pesquisa);
                          handleSearchSubmit(undefined, item.texto_pesquisa);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-[#FF6B00]/10 hover:text-[#FF6B00] text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                      >
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>{item.texto_pesquisa}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Popular Search Trends */}
              <div>
                <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Pesquisas em Destaque em Angola</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {searchTrends.slice(0, 6).map(trend => (
                    <button
                      key={trend.id}
                      type="button"
                      onClick={() => {
                        setQuery(trend.termo);
                        handleSearchSubmit(undefined, trend.termo);
                      }}
                      className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 hover:bg-orange-50/60 dark:hover:bg-slate-800 text-left transition-all border border-slate-100 dark:border-slate-800 group"
                    >
                      <div className="flex items-center gap-2">
                        <span className="p-1.5 rounded-xl bg-orange-100 dark:bg-orange-950/60 text-[#FF6B00]">
                          <TrendingUp className="w-3.5 h-3.5" />
                        </span>
                        <div>
                          <div className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-[#FF6B00] transition-colors">
                            {trend.termo}
                          </div>
                          {trend.categoria_sugerida && (
                            <div className="text-[10px] text-slate-400">
                              {trend.categoria_sugerida}
                            </div>
                          )}
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-full">
                        {trend.tendencia_crescimento || '🔥 Alta'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

            </div>
          )}

        </div>
      )}
    </div>
  );
};
