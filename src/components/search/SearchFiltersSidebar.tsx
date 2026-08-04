import React from 'react';
import { useCatalog } from '../../context/CatalogContext';
import { SearchFilterState } from '../../types/catalog';
import { renderCategoryIcon } from '../../utils/iconHelper';
import { 
  Filter, 
  RotateCcw, 
  Star, 
  Tag, 
  Store, 
  MapPin, 
  DollarSign, 
  Sparkles, 
  CheckSquare, 
  Square,
  Sliders
} from 'lucide-react';

interface SearchFiltersSidebarProps {
  filters: SearchFilterState;
  onChange: (newFilters: SearchFilterState) => void;
  onReset: () => void;
}

export const SearchFiltersSidebar: React.FC<SearchFiltersSidebarProps> = ({
  filters,
  onChange,
  onReset
}) => {
  const { categories, stores, products } = useCatalog();

  // Extract unique brands from catalog
  const availableBrands = Array.from(new Set(products.map(p => p.marca))).sort();

  // Provinces in Angola
  const provincias = ['Luanda', 'Benguela', 'Huambo', 'Cabinda', 'Huíla', 'Cuanza Sul', 'Namibe'];

  const handleMinPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value ? Number(e.target.value) : null;
    onChange({ ...filters, minPrice: val });
  };

  const handleMaxPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value ? Number(e.target.value) : null;
    onChange({ ...filters, maxPrice: val });
  };

  return (
    <div className="bg-white dark:bg-[#1E293B] rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-base">
          <Filter className="w-5 h-5 text-[#FF6B00]" />
          <span>Filtros ZUNGA</span>
        </div>

        <button
          onClick={onReset}
          className="text-xs font-bold text-slate-400 hover:text-[#FF6B00] flex items-center gap-1 transition-colors"
          title="Limpar todos os filtros"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Limpar</span>
        </button>
      </div>

      {/* 1. Category Filter */}
      <div className="space-y-3">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
          <Tag className="w-3.5 h-3.5 text-[#FF6B00]" />
          <span>Categorias</span>
        </label>
        <select
          value={filters.categoryId}
          onChange={(e) => onChange({ ...filters, categoryId: e.target.value, subcategoryId: 'todas' })}
          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-3 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#FF6B00]"
        >
          <option value="todas">Todas as Categorias</option>
          {categories.filter(c => c.activo).map(cat => (
            <option key={cat.id} value={cat.slug}>
              {cat.nome}
            </option>
          ))}
        </select>

        {/* Subcategories if category selected */}
        {filters.categoryId && filters.categoryId !== 'todas' && (
          <div className="pt-2">
            <label className="text-[11px] font-semibold text-slate-500 block mb-1.5">
              Subcategoria:
            </label>
            <select
              value={filters.subcategoryId}
              onChange={(e) => onChange({ ...filters, subcategoryId: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-2.5 text-xs font-medium text-slate-700 dark:text-slate-300 focus:outline-none focus:border-[#FF6B00]"
            >
              <option value="todas">Todas Subcategorias</option>
              {categories
                .find(c => c.slug === filters.categoryId || c.id === filters.categoryId)
                ?.subcategories?.map(sub => (
                  <option key={sub.id} value={sub.id}>
                    {sub.nome}
                  </option>
                ))}
            </select>
          </div>
        )}
      </div>

      {/* 2. Interactive Price Range Slider & Inputs */}
      <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
          <DollarSign className="w-3.5 h-3.5 text-emerald-500" />
          <span>Intervalo de Preço (Kz)</span>
        </label>

        {/* Price Slider */}
        <div className="space-y-2">
          <input
            type="range"
            min={0}
            max={3000000}
            step={50000}
            value={filters.maxPrice || 3000000}
            onChange={(e) => onChange({ ...filters, maxPrice: Number(e.target.value) })}
            className="w-full accent-[#FF6B00] cursor-pointer h-2 bg-slate-200 dark:bg-slate-700 rounded-lg"
          />
          <div className="flex justify-between text-[11px] font-bold text-slate-500">
            <span>0 Kz</span>
            <span>Até {(filters.maxPrice || 3000000).toLocaleString('pt-AO')} Kz</span>
          </div>
        </div>

        {/* Min / Max Numeric Inputs */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <div>
            <span className="text-[10px] text-slate-400 font-medium">Mínimo</span>
            <input
              type="number"
              placeholder="0"
              value={filters.minPrice || ''}
              onChange={handleMinPriceChange}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#FF6B00]"
            />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-medium">Máximo</span>
            <input
              type="number"
              placeholder="Ex: 1000000"
              value={filters.maxPrice || ''}
              onChange={handleMaxPriceChange}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#FF6B00]"
            />
          </div>
        </div>
      </div>

      {/* 3. Brand Selector */}
      <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-purple-500" />
          <span>Marca & Fabricante</span>
        </label>
        <select
          value={filters.marca}
          onChange={(e) => onChange({ ...filters, marca: e.target.value })}
          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-3 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#FF6B00]"
        >
          <option value="todas">Todas as Marcas</option>
          {availableBrands.map(marca => (
            <option key={marca} value={marca}>
              {marca}
            </option>
          ))}
        </select>
      </div>

      {/* 4. Store Selector */}
      <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
          <Store className="w-3.5 h-3.5 text-emerald-500" />
          <span>Loja Parceira</span>
        </label>
        <select
          value={filters.storeId}
          onChange={(e) => onChange({ ...filters, storeId: e.target.value })}
          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-3 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#FF6B00]"
        >
          <option value="todas">Todas as Lojas</option>
          {stores.map(store => (
            <option key={store.id} value={store.id}>
              {store.nome_loja} ({store.provincia})
            </option>
          ))}
        </select>
      </div>

      {/* 5. Location Filter (Province) */}
      <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-[#FF6B00]" />
          <span>Localização (Província)</span>
        </label>
        <select
          value={filters.provincia}
          onChange={(e) => onChange({ ...filters, provincia: e.target.value })}
          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-3 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#FF6B00]"
        >
          <option value="todas">Toda Angola</option>
          {provincias.map(p => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      {/* 6. Condition Filter */}
      <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Estado do Produto
        </label>
        <div className="grid grid-cols-2 gap-2">
          {[
            { id: 'TODOS', label: 'Todos' },
            { id: 'NOVO', label: 'Novo' },
            { id: 'SEMI_NOVO', label: 'Semi-Novo' },
            { id: 'USADO_COMO_NOVO', label: 'Usado' }
          ].map(cond => (
            <button
              key={cond.id}
              type="button"
              onClick={() => onChange({ ...filters, estadoItem: cond.id })}
              className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                filters.estadoItem === cond.id
                  ? 'bg-[#FF6B00] text-white shadow-md'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              {cond.label}
            </button>
          ))}
        </div>
      </div>

      {/* 7. Rating Threshold */}
      <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
          <span>Avaliação Mínima</span>
        </label>
        <div className="space-y-1">
          {[4.5, 4.0, 3.0, 0].map(stars => (
            <button
              key={stars}
              type="button"
              onClick={() => onChange({ ...filters, minRating: stars })}
              className={`w-full flex items-center justify-between p-2 rounded-xl text-xs font-semibold transition-colors ${
                filters.minRating === stars
                  ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-300'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              <div className="flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                <span>{stars === 0 ? 'Todas Avaliações' : `${stars}★ ou superior`}</span>
              </div>
              {filters.minRating === stars && <CheckSquare className="w-4 h-4 text-amber-600" />}
            </button>
          ))}
        </div>
      </div>

      {/* 8. Toggles (Promotions & Stock) */}
      <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <label
          onClick={() => onChange({ ...filters, apenasPromocao: !filters.apenasPromocao })}
          className="flex items-center justify-between cursor-pointer p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
            Apenas em Promoção / Desconto
          </span>
          {filters.apenasPromocao ? (
            <CheckSquare className="w-5 h-5 text-[#FF6B00]" />
          ) : (
            <Square className="w-5 h-5 text-slate-400" />
          )}
        </label>

        <label
          onClick={() => onChange({ ...filters, emEstoque: !filters.emEstoque })}
          className="flex items-center justify-between cursor-pointer p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
            Disponível em Estoque
          </span>
          {filters.emEstoque ? (
            <CheckSquare className="w-5 h-5 text-[#FF6B00]" />
          ) : (
            <Square className="w-5 h-5 text-slate-400" />
          )}
        </label>
      </div>

    </div>
  );
};
