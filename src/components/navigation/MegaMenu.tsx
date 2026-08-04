import React, { useState, useRef, useEffect } from 'react';
import { useCatalog } from '../../context/CatalogContext';
import { renderCategoryIcon } from '../../utils/iconHelper';
import { Category } from '../../types/catalog';
import { ChevronRight, Menu, Grid, ArrowRight, Sparkles, Tag, TrendingUp, X } from 'lucide-react';

interface MegaMenuProps {
  onNavigate: (path: string) => void;
  isOpen?: boolean;
  onClose?: () => void;
  isMobileDrawer?: boolean;
}

export const MegaMenu: React.FC<MegaMenuProps> = ({
  onNavigate,
  isOpen: externalIsOpen,
  onClose,
  isMobileDrawer = false
}) => {
  const { categories, products } = useCatalog();
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const [activeCategoryId, setActiveCategoryId] = useState<string>(categories[0]?.id || '');
  const menuRef = useRef<HTMLDivElement>(null);

  const isOpen = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen;

  // Active Category Object
  const activeCategory = categories.find(c => c.id === activeCategoryId) || categories[0];

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        if (onClose) onClose();
        setInternalIsOpen(false);
      }
    };
    if (isOpen && !isMobileDrawer) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, isMobileDrawer, onClose]);

  const handleCategoryClick = (cat: Category) => {
    onNavigate(`/categoria/${cat.slug}`);
    if (onClose) onClose();
    setInternalIsOpen(false);
  };

  const handleSubcategoryClick = (parentCat: Category, subCat: Category) => {
    onNavigate(`/categoria/${parentCat.slug}/${subCat.slug}`);
    if (onClose) onClose();
    setInternalIsOpen(false);
  };

  // Top featured products in active category
  const activeCategoryProducts = products.filter(p => 
    p.category_id === activeCategory?.id || 
    p.category_slug === activeCategory?.slug ||
    p.subcategoryId === activeCategory?.id
  ).slice(0, 3);

  if (isMobileDrawer) {
    if (!isOpen) return null;
    return (
      <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-start">
        <div className="w-full max-w-xs bg-white dark:bg-[#1E293B] h-full shadow-2xl flex flex-col overflow-y-auto animate-in slide-in-from-left">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-900 text-white">
            <div className="flex items-center gap-2 font-bold text-sm">
              <Grid className="w-5 h-5 text-[#FF6B00]" />
              <span>Categorias ZUNGA</span>
            </div>
            <button 
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-2 space-y-1">
            {categories.filter(c => c.activo).map(cat => (
              <div key={cat.id} className="border-b border-slate-100 dark:border-slate-800/50 py-1">
                <button
                  onClick={() => handleCategoryClick(cat)}
                  className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left text-sm font-semibold text-slate-800 dark:text-slate-100"
                >
                  <div className="flex items-center gap-3">
                    <span className="p-2 rounded-lg bg-orange-50 dark:bg-slate-800 text-[#FF6B00]">
                      {renderCategoryIcon(cat.icone, { className: "w-4 h-4" })}
                    </span>
                    <span>{cat.nome}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>

                {cat.subcategories && cat.subcategories.length > 0 && (
                  <div className="pl-12 pr-3 py-1 space-y-1">
                    {cat.subcategories.map(sub => (
                      <button
                        key={sub.id}
                        onClick={() => handleSubcategoryClick(cat, sub)}
                        className="w-full text-left py-1.5 px-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-[#FF6B00] dark:hover:text-[#FF6B00] flex items-center gap-1.5"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700"></span>
                        {sub.nome}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative" ref={menuRef}>
      {/* Trigger Button */}
      <button
        onClick={() => {
          if (onClose && isOpen) onClose();
          else setInternalIsOpen(!internalIsOpen);
        }}
        className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all group"
      >
        <Menu className="w-4 h-4 text-[#FF6B00] group-hover:scale-110 transition-transform" />
        <span className="tracking-wide uppercase">Todas as Categorias</span>
        <ChevronRight className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}`} />
      </button>

      {/* Desktop Mega Menu Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-[850px] bg-white dark:bg-[#1E293B] rounded-3xl shadow-2xl border border-slate-200/90 dark:border-slate-800 z-50 overflow-hidden flex animate-in fade-in slide-in-from-top-2 duration-150">
          
          {/* Left Sidebar: Primary Categories List */}
          <div className="w-72 bg-slate-50 dark:bg-slate-900/80 border-r border-slate-200 dark:border-slate-800/80 p-3 space-y-1 overflow-y-auto max-h-[480px]">
            <div className="px-3 py-2 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Grid className="w-3.5 h-3.5 text-[#FF6B00]" />
              <span>Navegação Principal</span>
            </div>

            {categories.filter(c => c.activo).map(cat => {
              const isActive = cat.id === activeCategoryId;
              return (
                <button
                  key={cat.id}
                  onMouseEnter={() => setActiveCategoryId(cat.id)}
                  onClick={() => handleCategoryClick(cat)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all text-left ${
                    isActive
                      ? 'bg-[#FF6B00] text-white shadow-lg shadow-[#FF6B00]/25'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`p-1.5 rounded-xl ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}>
                      {renderCategoryIcon(cat.icone, { className: "w-4 h-4" })}
                    </span>
                    <span className="truncate max-w-[140px]">{cat.nome}</span>
                  </div>
                  <ChevronRight className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                </button>
              );
            })}
          </div>

          {/* Right Content Area: Subcategories + Featured Products */}
          <div className="flex-1 p-6 flex flex-col justify-between bg-white dark:bg-[#1E293B]">
            <div>
              {/* Category Header */}
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#FF6B00]/10 text-[#FF6B00] flex items-center justify-center">
                    {renderCategoryIcon(activeCategory?.icone, { className: "w-5 h-5" })}
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                      {activeCategory?.nome}
                      <span className="text-[10px] font-normal px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                        {activeCategory?.subcategories?.length || 0} subcategorias
                      </span>
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                      {activeCategory?.descricao}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => activeCategory && handleCategoryClick(activeCategory)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold text-[#FF6B00] hover:bg-[#FF6B00]/10 transition-colors flex items-center gap-1"
                >
                  <span>Ver Tudo</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Subcategories Grid */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                {activeCategory?.subcategories && activeCategory.subcategories.length > 0 ? (
                  activeCategory.subcategories.filter(s => s.activo).map(sub => (
                    <button
                      key={sub.id}
                      onClick={() => handleSubcategoryClick(activeCategory, sub)}
                      className="group p-3 rounded-2xl border border-slate-100 dark:border-slate-800 hover:border-[#FF6B00] dark:hover:border-[#FF6B00] bg-slate-50/50 dark:bg-slate-800/40 hover:bg-orange-50/40 dark:hover:bg-slate-800 text-left transition-all"
                    >
                      <div className="font-bold text-xs text-slate-800 dark:text-slate-100 group-hover:text-[#FF6B00] transition-colors flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B00]"></span>
                        {sub.nome}
                      </div>
                      {sub.descricao && (
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 line-clamp-1 font-normal">
                          {sub.descricao}
                        </p>
                      )}
                    </button>
                  ))
                ) : (
                  <div className="col-span-2 text-xs text-slate-400 py-4 text-center">
                    Nenhuma subcategoria registada ainda nesta secção.
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Promo / Featured Section */}
            {activeCategoryProducts.length > 0 && (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#FF6B00]" />
                  <span>Destaques em {activeCategory?.nome}</span>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {activeCategoryProducts.map(p => (
                    <div
                      key={p.id}
                      onClick={() => {
                        onNavigate(`/produto/${p.slug}`);
                        if (onClose) onClose();
                        setInternalIsOpen(false);
                      }}
                      className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                    >
                      <img
                        src={p.imagem_principal}
                        alt={p.nome}
                        className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold text-slate-800 dark:text-slate-200 truncate">
                          {p.nome}
                        </div>
                        <div className="text-[10px] font-black text-[#FF6B00]">
                          {(p.preco_promocional || p.preco).toLocaleString('pt-AO')} Kz
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
