import React, { useState } from 'react';
import { Product } from '../../types/catalog';
import { useCart } from '../../context/CartContext';
import { 
  Star, 
  MapPin, 
  ShoppingBag, 
  Heart, 
  Sparkles, 
  ShieldCheck, 
  Eye,
  Check
} from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onNavigate: (path: string) => void;
  compact?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onNavigate, compact = false }) => {
  const { addToCart, toggleFavoriteProduct, isProductFavorite } = useCart();
  const [isAdded, setIsAdded] = useState(false);

  const isFavorite = isProductFavorite(product.id);
  const hasDiscount = Boolean(product.preco_promocional && product.preco_promocional < product.preco);
  const currentPrice = product.preco_promocional || product.preco;
  const discountPercentage = hasDiscount 
    ? Math.round(((product.preco - (product.preco_promocional as number)) / product.preco) * 100) 
    : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    const result = addToCart(product, 1);
    if (result.success) {
      setIsAdded(true);
      setTimeout(() => setIsAdded(false), 2000);
    }
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavoriteProduct(product.id);
  };

  return (
    <div
      onClick={() => onNavigate(`/produto/${product.slug}`)}
      className="group bg-white dark:bg-[#1E293B] rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-md hover:shadow-2xl hover:border-[#FF6B00]/50 transition-all duration-300 flex flex-col overflow-hidden cursor-pointer relative"
    >
      {/* Image Container */}
      <div className="relative aspect-square w-full bg-slate-100 dark:bg-slate-900 overflow-hidden">
        <img
          src={product.imagem_principal}
          alt={product.nome}
          className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
        />

        {/* Badges Top Left */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {product.patrocinado && (
            <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500 text-slate-950 shadow-md flex items-center gap-1">
              <Sparkles className="w-3 h-3 fill-slate-950" /> Patrocinado
            </span>
          )}
          {hasDiscount && (
            <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#EF4444] text-white shadow-md">
              -{discountPercentage}% OFF
            </span>
          )}
          {product.estado_item === 'NOVO' && !product.patrocinado && !hasDiscount && (
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-900/80 text-white backdrop-blur-md">
              Novo
            </span>
          )}
        </div>

        {/* Favorite Button Top Right */}
        <button
          type="button"
          onClick={handleToggleFavorite}
          className={`absolute top-3 right-3 p-2.5 rounded-2xl backdrop-blur-md transition-all z-10 shadow-md ${
            isFavorite
              ? 'bg-red-500 text-white'
              : 'bg-white/80 dark:bg-slate-900/80 text-slate-600 dark:text-slate-300 hover:text-red-500 hover:scale-110'
          }`}
          title="Guardar nos Favoritos"
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-white' : ''}`} />
        </button>

        {/* Quick Location Badge Bottom Left */}
        <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-slate-900/70 text-white backdrop-blur-md text-[10px] font-medium flex items-center gap-1">
          <MapPin className="w-3 h-3 text-[#FF6B00]" />
          <span>{product.provincia}</span>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
        <div>
          {/* Store & Category */}
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 mb-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const storeSlug = product.store_name === 'iStore Luanda Enterprise' ? 'istore-luanda' :
                                 product.store_name === 'ZUNGA Tech & Solar' ? 'zunga-tech-solar' :
                                 product.store_name === 'Boutique Benguela Elegance' ? 'boutique-benguela' :
                                 product.store_name === 'Móveis & Lar Huambo' ? 'moveis-lar-huambo' :
                                 product.store_id || product.store_name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
                onNavigate(`/loja/${storeSlug}`);
              }}
              className="truncate max-w-[140px] text-[#FF6B00] hover:underline font-bold text-left"
            >
              {product.store_name}
            </button>
            <span className="flex items-center gap-1 text-amber-500 font-bold">
              <Star className="w-3.5 h-3.5 fill-amber-500" />
              {product.avaliacao_media} ({product.total_avaliacoes})
            </span>
          </div>

          {/* Product Name */}
          <h3 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-2 leading-snug group-hover:text-[#FF6B00] transition-colors">
            {product.nome}
          </h3>
        </div>

        {/* Pricing & Cart Action */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
          <div>
            {hasDiscount && (
              <div className="text-[11px] text-slate-400 line-through">
                {product.preco.toLocaleString('pt-AO')} Kz
              </div>
            )}
            <div className="text-base font-black text-[#FF6B00]">
              {currentPrice.toLocaleString('pt-AO')} <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Kz</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-md ${
              isAdded
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-900 dark:bg-slate-800 hover:bg-[#FF6B00] text-white'
            }`}
          >
            {isAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Adicionado</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Comprar</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
