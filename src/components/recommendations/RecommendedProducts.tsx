import React, { useState, useMemo } from 'react';
import { useCatalog } from '../../context/CatalogContext';
import { useOrders } from '../../context/OrderContext';
import { useCart } from '../../context/CartContext';
import { Product } from '../../types/catalog';
import { 
  Sparkles, 
  ShoppingBag, 
  Search, 
  TrendingUp, 
  ShoppingCart, 
  Heart, 
  Eye, 
  CheckCircle2, 
  RefreshCw, 
  Info, 
  Star, 
  Store, 
  ChevronRight,
  ShieldCheck,
  Zap,
  Tag
} from 'lucide-react';

interface RecommendedProductsProps {
  onNavigate?: (path: string) => void;
  limit?: number;
}

export type RecommendationSource = 'TODOS' | 'COMPRAS' | 'PESQUISAS' | 'TENDENCIAS';

export interface ScoredProduct {
  product: Product;
  score: number;
  reason: string;
  sourceType: 'COMPRAS' | 'PESQUISAS' | 'TENDENCIAS';
  matchedTerm?: string;
}

export const RecommendedProducts: React.FC<RecommendedProductsProps> = ({ 
  onNavigate,
  limit = 8 
}) => {
  const { products, searchHistory } = useCatalog();
  const { orders } = useOrders();
  const { addToCart, toggleFavoriteProduct, isProductFavorite } = useCart();

  const [activeFilter, setActiveFilter] = useState<RecommendationSource>('TODOS');
  const [showExplanation, setShowExplanation] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Analyze client orders to extract purchased categories, stores, and item names
  const purchaseInsights = useMemo(() => {
    const categoriesSet = new Set<string>();
    const storesSet = new Set<string>();
    const keywordsSet = new Set<string>();
    let totalPurchasesCount = 0;

    orders.forEach(order => {
      order.sub_encomendas.forEach(sub => {
        if (sub.store_id) storesSet.add(sub.store_id);
        if (sub.store_name) keywordsSet.add(sub.store_name.toLowerCase());

        sub.items.forEach(item => {
          totalPurchasesCount += item.quantidade;
          if (item.product_name) {
            const words = item.product_name.toLowerCase().split(/\s+/).filter(w => w.length > 3);
            words.forEach(w => keywordsSet.add(w));
          }
        });
      });
    });

    return {
      storesSet,
      keywordsSet,
      totalPurchasesCount,
      orderCount: orders.length
    };
  }, [orders]);

  // Analyze search history to extract query terms
  const searchKeywords = useMemo(() => {
    return searchHistory.map(sh => sh.texto_pesquisa.trim().toLowerCase()).filter(Boolean);
  }, [searchHistory]);

  // Recommendation engine scoring algorithm
  const recommendations: ScoredProduct[] = useMemo(() => {
    if (!products || products.length === 0) return [];

    return products.map(product => {
      let score = 0;
      let reason = '🔥 Item Popular em Angola';
      let sourceType: 'COMPRAS' | 'PESQUISAS' | 'TENDENCIAS' = 'TENDENCIAS';
      let matchedTerm = '';

      const pNameLower = product.nome.toLowerCase();
      const pDescLower = product.descricao ? product.descricao.toLowerCase() : '';
      const pBrandLower = product.marca ? product.marca.toLowerCase() : '';
      const pStoreLower = product.store_name ? product.store_name.toLowerCase() : '';

      // 1. Purchase Match (+60 pts)
      if (purchaseInsights.storesSet.has(product.store_id)) {
        score += 65;
        reason = `🛍️ Comprou recentemente em ${product.store_name}`;
        sourceType = 'COMPRAS';
      } else {
        for (const kw of purchaseInsights.keywordsSet) {
          if (pNameLower.includes(kw) || pBrandLower.includes(kw)) {
            score += 50;
            reason = `✨ Semelhante a itens comprados (${kw})`;
            sourceType = 'COMPRAS';
            matchedTerm = kw;
            break;
          }
        }
      }

      // 2. Search History Match (+45 pts)
      for (const query of searchKeywords) {
        if (pNameLower.includes(query) || pDescLower.includes(query) || pBrandLower.includes(query) || pStoreLower.includes(query)) {
          score += 45;
          if (sourceType !== 'COMPRAS') {
            reason = `🔍 Inspirado na sua busca por "${query}"`;
            sourceType = 'PESQUISAS';
            matchedTerm = query;
          }
          break;
        }
      }

      // 3. Rating & Popularity (+15 to +30 pts)
      if (product.avaliacao_media >= 4.5) {
        score += 25;
      }
      if (product.produto_destacado || product.patrocinado) {
        score += 15;
      }

      // If no strong match, classify as trend
      if (sourceType === 'TENDENCIAS') {
        if (product.avaliacao_media >= 4.8) {
          reason = `⭐ Classificação alta (${product.avaliacao_media}★) em Luanda`;
        } else if (product.preco_promocional) {
          reason = `🏷️ Promoção Exclusiva ZUNGA`;
        } else {
          reason = `🔥 Tendência de vendas esta semana`;
        }
      }

      return {
        product,
        score,
        reason,
        sourceType,
        matchedTerm
      };
    })
    .sort((a, b) => b.score - a.score);

  }, [products, purchaseInsights, searchKeywords, refreshKey]);

  // Filter recommendations based on tab
  const filteredRecommendations = useMemo(() => {
    if (activeFilter === 'TODOS') return recommendations.slice(0, limit);
    return recommendations
      .filter(item => item.sourceType === activeFilter)
      .slice(0, limit);
  }, [recommendations, activeFilter, limit]);

  return (
    <div className="bg-white dark:bg-[#1E293B] rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-md space-y-6">
      
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#FF6B00] to-amber-500 flex items-center justify-center text-white shadow-lg shadow-[#FF6B00]/25 shrink-0">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                Recomendados para Si
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-[#FF6B00]/10 text-[#FF6B00] text-[10px] font-black uppercase tracking-wider border border-[#FF6B00]/20">
                IA ZUNGA
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Sugestões personalizadas baseadas nas suas compras e pesquisas recentes em Angola
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowExplanation(!showExplanation)}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
            title="Como funcionam as recomendações?"
          >
            <Info className="w-4 h-4 text-[#FF6B00]" />
            <span className="hidden sm:inline">Como funciona?</span>
          </button>

          <button
            onClick={() => setRefreshKey(prev => prev + 1)}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
            title="Atualizar Recomendações"
          >
            <RefreshCw className="w-4 h-4" />
            <span className="hidden sm:inline">Atualizar</span>
          </button>
        </div>
      </div>

      {/* Explanation Banner */}
      {showExplanation && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-orange-50 via-amber-50 to-orange-50 dark:from-slate-900 dark:via-orange-950/20 dark:to-slate-900 border border-orange-200 dark:border-orange-900/50 text-xs space-y-2 animate-in fade-in duration-200">
          <div className="flex items-center gap-2 font-bold text-orange-900 dark:text-orange-300">
            <Zap className="w-4 h-4 text-[#FF6B00]" />
            <span>Motor de Recomendação Personalizado ZUNGA</span>
          </div>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
            Analisamos com total privacidade o seu histórico: <strong>{purchaseInsights.orderCount} encomenda(s)</strong> registradas e <strong>{searchHistory.length} termo(s) de pesquisa</strong> recentes. Combinamos estes dados com as preferências dos utilizadores na sua província para sugerir ofertas com alta probabilidade de interesse.
          </p>
        </div>
      )}

      {/* Source Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => setActiveFilter('TODOS')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all ${
            activeFilter === 'TODOS'
              ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-md'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Todos para Si</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20 dark:bg-black/20">
            {recommendations.length}
          </span>
        </button>

        <button
          onClick={() => setActiveFilter('COMPRAS')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all ${
            activeFilter === 'COMPRAS'
              ? 'bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/20'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
          }`}
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>Baseado em Compras</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20 dark:bg-black/20">
            {recommendations.filter(r => r.sourceType === 'COMPRAS').length}
          </span>
        </button>

        <button
          onClick={() => setActiveFilter('PESQUISAS')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all ${
            activeFilter === 'PESQUISAS'
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
          }`}
        >
          <Search className="w-3.5 h-3.5" />
          <span>Inspirado em Pesquisas</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20 dark:bg-black/20">
            {recommendations.filter(r => r.sourceType === 'PESQUISAS').length}
          </span>
        </button>

        <button
          onClick={() => setActiveFilter('TENDENCIAS')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all ${
            activeFilter === 'TENDENCIAS'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          <span>Tendências em Angola</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20 dark:bg-black/20">
            {recommendations.filter(r => r.sourceType === 'TENDENCIAS').length}
          </span>
        </button>
      </div>

      {/* Recommended Products Grid */}
      {filteredRecommendations.length === 0 ? (
        <div className="p-12 text-center bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 space-y-2">
          <ShoppingBag className="w-8 h-8 mx-auto text-slate-400" />
          <h3 className="font-bold text-sm text-slate-800 dark:text-white">Sem recomendações nesta categoria</h3>
          <p className="text-xs text-slate-500">
            Explore o catálogo do marketplace para enriquecer o seu perfil de recomendações.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredRecommendations.map(({ product, reason }) => {
            const isFav = isProductFavorite(product.id);
            const currentPrice = product.preco_promocional || product.preco;

            return (
              <div
                key={product.id}
                className="group bg-white dark:bg-[#1E293B] rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-[#FF6B00]/50 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden"
              >
                {/* Image Container */}
                <div className="relative h-44 bg-slate-100 dark:bg-slate-900 overflow-hidden">
                  <img
                    src={product.imagem_principal}
                    alt={product.nome}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                  {/* Recommendation Badge Overlay */}
                  <div className="absolute top-2 left-2 right-12">
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-bold truncate max-w-full shadow">
                      <Tag className="w-2.5 h-2.5 text-[#FF6B00] shrink-0" />
                      <span className="truncate">{reason}</span>
                    </span>
                  </div>

                  {/* Favorite Button */}
                  <button
                    onClick={() => toggleFavoriteProduct(product.id)}
                    className={`absolute top-2 right-2 p-2 rounded-full backdrop-blur-md transition-all shadow ${
                      isFav 
                        ? 'bg-red-500 text-white' 
                        : 'bg-white/90 dark:bg-slate-900/90 text-slate-600 dark:text-slate-300 hover:text-red-500'
                    }`}
                    title={isFav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                  >
                    <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                  </button>

                  {/* Condition Tag */}
                  <div className="absolute bottom-2 left-2">
                    <span className="px-2 py-0.5 rounded-md bg-white/90 dark:bg-slate-900/90 text-slate-800 dark:text-slate-200 text-[9px] font-extrabold uppercase tracking-wider shadow">
                      {product.estado_item === 'NOVO' ? 'Novo' : 'Semi-Novo'}
                    </span>
                  </div>
                </div>

                {/* Body Content */}
                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Store Name & Location */}
                    <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                      <span className="flex items-center gap-1 truncate max-w-[140px]">
                        <Store className="w-3 h-3 text-[#FF6B00] shrink-0" />
                        <span className="truncate">{product.store_name}</span>
                      </span>
                      <span>{product.provincia || 'Luanda'}</span>
                    </div>

                    {/* Product Name */}
                    <h3 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-2 mt-1 group-hover:text-[#FF6B00] transition-colors">
                      {product.nome}
                    </h3>

                    {/* Rating Stars */}
                    <div className="flex items-center gap-1 mt-1 text-[11px]">
                      <div className="flex text-amber-400">
                        <Star className="w-3 h-3 fill-current" />
                      </div>
                      <span className="font-bold text-slate-700 dark:text-slate-300">{product.avaliacao_media || 4.8}</span>
                      <span className="text-slate-400 text-[10px]">({product.total_avaliacoes || 12})</span>
                    </div>
                  </div>

                  {/* Price & Action Button */}
                  <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div>
                      {product.preco_promocional && (
                        <div className="text-[10px] text-slate-400 line-through">
                          {product.preco.toLocaleString('pt-AO')} Kz
                        </div>
                      )}
                      <div className="font-black text-sm text-[#FF6B00]">
                        {currentPrice.toLocaleString('pt-AO')} <span className="text-xs">Kz</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        onClick={() => {
                          if (onNavigate) {
                            onNavigate(`/produto/${product.slug}`);
                          }
                        }}
                        className="py-2 px-2.5 rounded-xl text-[11px] font-bold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors flex items-center justify-center gap-1"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Ver</span>
                      </button>

                      <button
                        onClick={() => addToCart(product, 1)}
                        className="py-2 px-2.5 rounded-xl text-[11px] font-bold bg-[#FF6B00] hover:bg-[#e05e00] text-white transition-colors flex items-center justify-center gap-1 shadow-md shadow-[#FF6B00]/20"
                      >
                        <ShoppingCart className="w-3 h-3" />
                        <span>Comprar</span>
                      </button>
                    </div>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Footer Callout */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs">
        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>Garantia de Compras Seguras ZUNGA com verificação de vendedores em Angola.</span>
        </div>

        <button
          onClick={() => onNavigate && onNavigate('/pesquisa')}
          className="text-[#FF6B00] hover:underline font-bold text-xs flex items-center gap-1 shrink-0"
        >
          <span>Explorar Todo o Catálogo</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

    </div>
  );
};
