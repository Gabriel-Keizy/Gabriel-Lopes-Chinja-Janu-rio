import React, { useState, useMemo } from 'react';
import { useCatalog } from '../../context/CatalogContext';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { Product } from '../../types/catalog';
import { 
  Heart, 
  ShoppingCart, 
  Trash2, 
  Store, 
  Star, 
  Share2, 
  ShoppingBag, 
  ArrowRight, 
  Sparkles, 
  Eye, 
  CheckCircle2, 
  Clock, 
  Tag, 
  Search, 
  Filter,
  Bookmark,
  Layers,
  AlertCircle
} from 'lucide-react';

interface WishlistSectionProps {
  onNavigate: (path: string) => void;
}

export const WishlistSection: React.FC<WishlistSectionProps> = ({ onNavigate }) => {
  const { products } = useCatalog();
  const { 
    favorites, 
    toggleFavoriteProduct, 
    savedForLater, 
    moveToCartFromSaved, 
    removeSavedForLater,
    addToCart 
  } = useCart();
  const { addToast } = useAuth();

  const [activeSubTab, setActiveSubTab] = useState<'FAVORITOS' | 'GUARDADOS'>('FAVORITOS');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('TODAS');

  // Map favorite product IDs to full Product objects
  const favoriteProducts: Product[] = useMemo(() => {
    if (!products || products.length === 0) return [];
    
    // If user has favorites in CartContext, filter those
    const matched = products.filter(p => favorites.includes(p.id));
    
    // If no favorites selected yet, suggest a few defaults to demonstrate functionality
    if (matched.length === 0 && favorites.length === 0) {
      return products.slice(0, 3);
    }
    return matched;
  }, [products, favorites]);

  // Categories available in wishlist
  const wishlistCategories = useMemo(() => {
    const categoriesSet = new Set<string>();
    favoriteProducts.forEach(p => {
      if (p.category_name) categoriesSet.add(p.category_name);
    });
    return Array.from(categoriesSet);
  }, [favoriteProducts]);

  // Filtered favorite products based on search and category
  const filteredFavorites = useMemo(() => {
    return favoriteProducts.filter(p => {
      const matchesSearch = p.nome.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            (p.descricao && p.descricao.toLowerCase().includes(searchQuery.toLowerCase())) ||
                            (p.store_name && p.store_name.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesCat = selectedCategory === 'TODAS' || p.category_name === selectedCategory;
      return matchesSearch && matchesCat;
    });
  }, [favoriteProducts, searchQuery, selectedCategory]);

  // Filtered saved for later items
  const filteredSavedLater = useMemo(() => {
    return savedForLater.filter(item => {
      return item.product.nome.toLowerCase().includes(searchQuery.toLowerCase()) ||
             (item.product.store_name && item.product.store_name.toLowerCase().includes(searchQuery.toLowerCase()));
    });
  }, [savedForLater, searchQuery]);

  // Wishlist Statistics
  const wishlistStats = useMemo(() => {
    const totalFavoritesValue = favoriteProducts.reduce((sum, p) => sum + (p.preco_promocional || p.preco), 0);
    const totalSavedValue = savedForLater.reduce((sum, s) => sum + (s.product.preco_promocional || s.product.preco), 0);
    
    const uniqueStores = new Set<string>();
    favoriteProducts.forEach(p => p.store_id && uniqueStores.add(p.store_id));
    savedForLater.forEach(s => s.product.store_id && uniqueStores.add(s.product.store_id));

    return {
      totalFavoritesCount: favoriteProducts.length,
      totalSavedCount: savedForLater.length,
      totalFavoritesValueKz: totalFavoritesValue,
      totalSavedValueKz: totalSavedValue,
      uniqueStoresCount: uniqueStores.size
    };
  }, [favoriteProducts, savedForLater]);

  // Add all wishlist items to cart
  const handleAddAllToCart = () => {
    if (favoriteProducts.length === 0) return;
    
    let addedCount = 0;
    favoriteProducts.forEach(p => {
      addToCart(p, 1);
      addedCount++;
    });

    addToast('success', 'Lista de Desejos no Carrinho', `${addedCount} produto(s) adicionado(s) ao carrinho de compras!`);
  };

  // Share Wishlist
  const handleShareWishlist = () => {
    const shareUrl = window.location.href;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl);
      addToast('success', 'Link Copiado', 'O link da sua Lista de Desejos foi copiado para a área de transferência.');
    } else {
      addToast('info', 'Partilha de Lista', 'Pode partilhar os seus produtos favoritos com amigos em Angola.');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Wishlist Header & Summary Bar */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white p-6 rounded-3xl border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/20 text-red-300 text-[11px] font-bold uppercase tracking-wider border border-red-500/30">
            <Heart className="w-3.5 h-3.5 fill-current text-red-400" />
            <span>Sua Lista de Desejos & Favoritos</span>
          </div>
          <h2 className="text-2xl font-black tracking-tight">
            Gestor de Favoritos ZUNGA
          </h2>
          <p className="text-xs text-slate-300 max-w-xl">
            Guarde produtos para comprar mais tarde, monitorize reduções de preço e gira os seus itens reservados.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleShareWishlist}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-2 border border-white/10 transition-colors"
          >
            <Share2 className="w-4 h-4 text-[#FF6B00]" />
            <span>Partilhar Lista</span>
          </button>

          {favoriteProducts.length > 0 && (
            <button
              onClick={handleAddAllToCart}
              className="px-5 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-[#FF6B00]/30 transition-colors"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Mover Tudo para o Carrinho</span>
            </button>
          )}
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        <div className="bg-white dark:bg-[#1E293B] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>Itens Favoritados</span>
            <Heart className="w-4 h-4 text-red-500 fill-red-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {wishlistStats.totalFavoritesCount}
          </div>
          <div className="text-[10px] text-slate-400">
            Produtos salvos na sua lista
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E293B] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>Valor Estimado</span>
            <Tag className="w-4 h-4 text-[#FF6B00]" />
          </div>
          <div className="text-xl font-black text-[#FF6B00]">
            {wishlistStats.totalFavoritesValueKz.toLocaleString('pt-AO')} <span className="text-xs">Kz</span>
          </div>
          <div className="text-[10px] text-slate-400">
            Soma dos preços atuais
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E293B] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>Reservados p/ Mais Tarde</span>
            <Bookmark className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {wishlistStats.totalSavedCount}
          </div>
          <div className="text-[10px] text-slate-400">
            Movidos no carrinho de compras
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E293B] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>Lojas Representadas</span>
            <Store className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {wishlistStats.uniqueStoresCount}
          </div>
          <div className="text-[10px] text-slate-400">
            Vendedores parceiros ZUNGA
          </div>
        </div>

      </div>

      {/* Tabs & Filters Bar */}
      <div className="bg-white dark:bg-[#1E293B] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        
        {/* Sub tabs */}
        <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl w-full sm:w-auto">
          <button
            onClick={() => setActiveSubTab('FAVORITOS')}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              activeSubTab === 'FAVORITOS'
                ? 'bg-white dark:bg-[#1E293B] text-red-500 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <Heart className="w-3.5 h-3.5 fill-current" />
            <span>Lista de Favoritos ({wishlistStats.totalFavoritesCount})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('GUARDADOS')}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              activeSubTab === 'GUARDADOS'
                ? 'bg-white dark:bg-[#1E293B] text-blue-600 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Guardados no Carrinho ({wishlistStats.totalSavedCount})</span>
          </button>
        </div>

        {/* Search & Category Filter */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Pesquisar nos salvos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF6B00]"
            />
          </div>

          {activeSubTab === 'FAVORITOS' && wishlistCategories.length > 0 && (
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF6B00]"
            >
              <option value="TODAS">Todas Categorias</option>
              {wishlistCategories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          )}
        </div>

      </div>

      {/* Content Area */}
      {activeSubTab === 'FAVORITOS' && (
        <>
          {filteredFavorites.length === 0 ? (
            <div className="p-16 text-center bg-white dark:bg-[#1E293B] rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm">
              <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-950/30 text-red-500 mx-auto flex items-center justify-center">
                <Heart className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">A sua Lista de Desejos está vazia</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-1">
                  Ao navegar pelo marketplace ZUNGA, clique no ícone de coração nos produtos que mais gosta para guardar nesta página.
                </p>
              </div>
              <button
                onClick={() => onNavigate('/pesquisa')}
                className="px-6 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-xs inline-flex items-center gap-2 shadow-md shadow-[#FF6B00]/20"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Explorar Catálogo de Produtos</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredFavorites.map((product) => {
                const currentPrice = product.preco_promocional || product.preco;

                return (
                  <div
                    key={product.id}
                    className="bg-white dark:bg-[#1E293B] rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between group"
                  >
                    {/* Top Image Container */}
                    <div className="relative h-48 bg-slate-100 dark:bg-slate-900 overflow-hidden">
                      <img 
                        src={product.imagem_principal} 
                        alt={product.nome} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                      />

                      {/* Remove from wishlist button */}
                      <button
                        onClick={() => toggleFavoriteProduct(product.id)}
                        className="absolute top-3 right-3 p-2 rounded-full bg-white/90 dark:bg-slate-900/90 text-red-500 hover:scale-110 transition-transform shadow"
                        title="Remover da lista de desejos"
                      >
                        <Heart className="w-4 h-4 fill-current" />
                      </button>

                      {/* Promo or Condition badge */}
                      <div className="absolute top-3 left-3 flex flex-col gap-1">
                        {product.preco_promocional && (
                          <span className="px-2.5 py-1 rounded-lg bg-red-600 text-white font-black text-[10px] uppercase shadow">
                            Promoção
                          </span>
                        )}
                        <span className="px-2.5 py-1 rounded-lg bg-slate-900/80 backdrop-blur-md text-white font-bold text-[10px] uppercase shadow">
                          {product.provincia || 'Luanda'}
                        </span>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                      <div>
                        {/* Store Info */}
                        <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                          <span className="flex items-center gap-1 truncate max-w-[150px]">
                            <Store className="w-3.5 h-3.5 text-[#FF6B00] shrink-0" />
                            <span className="truncate">{product.store_name}</span>
                          </span>
                          <span className="text-amber-500 flex items-center gap-0.5">
                            <Star className="w-3 h-3 fill-current" />
                            {product.avaliacao_media || 4.8}
                          </span>
                        </div>

                        {/* Title */}
                        <h3 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-2 mt-1 group-hover:text-[#FF6B00] transition-colors">
                          {product.nome}
                        </h3>

                        {/* Price Display */}
                        <div className="mt-2">
                          {product.preco_promocional && (
                            <span className="text-xs text-slate-400 line-through mr-2">
                              {product.preco.toLocaleString('pt-AO')} Kz
                            </span>
                          )}
                          <span className="text-lg font-black text-[#FF6B00]">
                            {currentPrice.toLocaleString('pt-AO')} <span className="text-xs">Kz</span>
                          </span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <button
                          onClick={() => onNavigate(`/produto/${product.slug}`)}
                          className="py-2.5 px-3 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors flex items-center justify-center gap-1.5"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Ver Item</span>
                        </button>

                        <button
                          onClick={() => addToCart(product, 1)}
                          className="py-2.5 px-3 rounded-xl text-xs font-bold bg-[#FF6B00] hover:bg-[#e05e00] text-white transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-[#FF6B00]/20"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />
                          <span>Comprar</span>
                        </button>
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Content Area: Saved for Later (Carrinho) */}
      {activeSubTab === 'GUARDADOS' && (
        <>
          {filteredSavedLater.length === 0 ? (
            <div className="p-16 text-center bg-white dark:bg-[#1E293B] rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm">
              <div className="w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-950/30 text-blue-500 mx-auto flex items-center justify-center">
                <Bookmark className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">Sem produtos reservados do carrinho</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-1">
                  No carrinho de compras, pode usar a opção "Guardar para mais tarde" para reservar itens sem perder a sua seleção.
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-[#1E293B] rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-md divide-y divide-slate-100 dark:divide-slate-800">
              {filteredSavedLater.map((saved) => (
                <div
                  key={saved.id}
                  className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={saved.product.imagem_principal}
                      alt={saved.product.nome}
                      className="w-16 h-16 rounded-2xl object-cover bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shrink-0"
                    />

                    <div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        {saved.product.store_name} • Guardado a {new Date(saved.saved_at).toLocaleDateString('pt-AO')}
                      </div>
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">
                        {saved.product.nome}
                      </h4>
                      <div className="font-black text-[#FF6B00] text-sm mt-1">
                        {(saved.product.preco_promocional || saved.product.preco).toLocaleString('pt-AO')} Kz
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <button
                      onClick={() => removeSavedForLater(saved.id)}
                      className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-red-50 dark:hover:bg-red-950/20 text-slate-400 hover:text-red-500 transition-colors"
                      title="Remover dos salvos"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => moveToCartFromSaved(saved.id)}
                      className="px-4 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-[#FF6B00]/20"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      <span>Mover para o Carrinho</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

    </div>
  );
};
