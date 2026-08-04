import React, { useEffect, useState } from 'react';
import { useCatalog } from '../context/CatalogContext';
import { SearchFilterState } from '../types/catalog';
import { SearchFiltersSidebar } from '../components/search/SearchFiltersSidebar';
import { ProductCard } from '../components/search/ProductCard';
import { Breadcrumbs } from '../components/navigation/Breadcrumbs';
import { SEOMetaTags } from '../components/common/SEOMetaTags';
import { renderCategoryIcon } from '../utils/iconHelper';
import { 
  Sparkles, 
  Tag, 
  ArrowRight, 
  Layers, 
  Filter, 
  Grid, 
  List,
  Store,
  CheckCircle2
} from 'lucide-react';

interface CategoryPageProps {
  onNavigate: (path: string) => void;
  categorySlug: string;
  subcategorySlug?: string;
}

export const CategoryPage: React.FC<CategoryPageProps> = ({
  onNavigate,
  categorySlug,
  subcategorySlug
}) => {
  const { categories, getCategoryBySlug, getFilteredProducts, recordCategoryVisit } = useCatalog();

  const category = getCategoryBySlug(categorySlug);
  const subcategory = subcategorySlug ? getCategoryBySlug(subcategorySlug) : undefined;

  const [filters, setFilters] = useState<SearchFilterState>({
    query: '',
    categoryId: category?.slug || categorySlug,
    subcategoryId: subcategory?.id || 'todas',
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
  });

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    if (category) {
      recordCategoryVisit(category.id);
      setFilters(prev => ({
        ...prev,
        categoryId: category.slug,
        subcategoryId: subcategory?.id || 'todas'
      }));
    }
  }, [categorySlug, subcategorySlug, category]);

  const { products: categoryProducts, totalCount } = getFilteredProducts(filters);

  if (!category) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-black text-slate-900 dark:text-white">Categoria não encontrada</h2>
        <p className="text-xs text-slate-500">A categoria solicitada não existe ou foi desativada.</p>
        <button
          onClick={() => onNavigate('/pesquisa')}
          className="px-6 py-3 rounded-2xl bg-[#FF6B00] text-white font-bold text-xs"
        >
          Explorar Catálogo Geral
        </button>
      </div>
    );
  }

  const seoTitle = category.seo_title || `Comprar ${category.nome} em Luanda e Angola | ZUNGA`;
  const seoDesc = category.seo_description || category.descricao || `Catálogo completo de ${category.nome} no ZUNGA.`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SEOMetaTags
        title={seoTitle}
        description={seoDesc}
        ogImage={category.imagem}
      />

      {/* Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: category.nome, path: `/categoria/${category.slug}` },
          ...(subcategory ? [{ label: subcategory.nome }] : [])
        ]}
        onNavigate={onNavigate}
      />

      {/* Category Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden shadow-2xl bg-slate-900 text-white min-h-[220px] flex items-center">
        {category.imagem && (
          <img
            src={category.imagem}
            alt={category.nome}
            className="absolute inset-0 w-full h-full object-cover opacity-35 mix-blend-overlay"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/90 to-transparent"></div>

        <div className="relative z-10 p-8 sm:p-12 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF6B00] text-white text-[11px] font-black uppercase tracking-wider">
            {renderCategoryIcon(category.icone, { className: "w-3.5 h-3.5" })}
            <span>Categoria ZUNGA</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
            {subcategory ? subcategory.nome : category.nome}
          </h1>

          <p className="text-sm text-slate-300 leading-relaxed line-clamp-2">
            {category.descricao}
          </p>

          <div className="pt-2 flex items-center gap-4 text-xs font-semibold text-slate-400">
            <span>{totalCount} produtos disponíveis</span>
            <span>•</span>
            <span>Entrega Garantida em Angola</span>
          </div>
        </div>
      </div>

      {/* Subcategories Horizontal Pills */}
      {category.subcategories && category.subcategories.length > 0 && (
        <div className="space-y-3">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-[#FF6B00]" />
            <span>Subcategorias em {category.nome}</span>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onNavigate(`/categoria/${category.slug}`)}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
                !subcategorySlug
                  ? 'bg-[#FF6B00] text-white shadow-lg shadow-[#FF6B00]/25'
                  : 'bg-white dark:bg-[#1E293B] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-[#FF6B00]'
              }`}
            >
              Todas em {category.nome}
            </button>

            {category.subcategories.map(sub => {
              const isSubActive = subcategorySlug === sub.slug;
              return (
                <button
                  key={sub.id}
                  onClick={() => onNavigate(`/categoria/${category.slug}/${sub.slug}`)}
                  className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    isSubActive
                      ? 'bg-[#FF6B00] text-white shadow-lg shadow-[#FF6B00]/25'
                      : 'bg-white dark:bg-[#1E293B] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-[#FF6B00]'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700"></span>
                  <span>{sub.nome}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Products Grid & Sidebar Filters */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <SearchFiltersSidebar
            filters={filters}
            onChange={(newF) => setFilters(newF)}
            onReset={() => setFilters({
              query: '',
              categoryId: category.slug,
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
            })}
          />
        </div>

        {/* Main Grid */}
        <div className="lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between bg-white dark:bg-[#1E293B] p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
              A mostrar {totalCount} produtos em {subcategory ? subcategory.nome : category.nome}
            </span>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-400">Ordenar:</span>
              <select
                value={filters.sortBy}
                onChange={(e) => setFilters({ ...filters, sortBy: e.target.value as any })}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-200"
              >
                <option value="relevancia">Relevância</option>
                <option value="recentes">Mais Recentes</option>
                <option value="mais_vendidos">Mais Vendidos</option>
                <option value="menor_preco">Menor Preço</option>
                <option value="maior_preco">Maior Preço</option>
              </select>
            </div>
          </div>

          {categoryProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {categoryProducts.map(product => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-[#1E293B] p-12 rounded-3xl text-center space-y-3">
              <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                Nenhum produto disponível nesta categoria no momento.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
