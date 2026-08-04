import React from 'react';
import { useCart } from '../../context/CartContext';
import { 
  ShoppingBag, 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  ArrowRight, 
  ShieldCheck, 
  Truck, 
  Store,
  Sparkles,
  Heart,
  Bookmark
} from 'lucide-react';

interface MiniCartDrawerProps {
  onNavigate: (path: string) => void;
  onOpenCheckout?: () => void;
}

export const MiniCartDrawer: React.FC<MiniCartDrawerProps> = ({ onNavigate, onOpenCheckout }) => {
  const { 
    isMiniCartOpen, 
    closeMiniCart, 
    cartItems, 
    removeFromCart, 
    updateQuantity, 
    subtotal, 
    totalItemsCount,
    saveForLater,
    moveToFavorites
  } = useCart();

  if (!isMiniCartOpen) return null;

  // Free shipping threshold progress bar
  const freeShippingThreshold = 100000;
  const progressPercent = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));
  const amountNeededForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);

  const handleGoToCartPage = () => {
    closeMiniCart();
    onNavigate('/carrinho');
  };

  const handleCheckoutClick = () => {
    closeMiniCart();
    if (onOpenCheckout) {
      onOpenCheckout();
    } else {
      onNavigate('/carrinho?checkout=true');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-in fade-in duration-200">
      {/* Backdrop overlay */}
      <div 
        onClick={closeMiniCart}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
      />

      {/* Slide-over panel */}
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white dark:bg-[#1E293B] shadow-2xl flex flex-col border-l border-slate-200 dark:border-slate-800">
          
          {/* Header */}
          <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/40">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#FF6B00] text-white flex items-center justify-center shadow-md shadow-[#FF6B00]/20">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <span>Meu Carrinho</span>
                  <span className="px-2 py-0.5 rounded-full bg-orange-100 dark:bg-orange-950 text-[#FF6B00] text-xs font-bold">
                    {totalItemsCount}
                  </span>
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Resumo rápido dos seus artigos
                </p>
              </div>
            </div>

            <button
              onClick={closeMiniCart}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Meter */}
          {cartItems.length > 0 && (
            <div className="px-5 py-3 bg-orange-50/70 dark:bg-orange-950/30 border-b border-orange-100 dark:border-orange-900/40">
              <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                <span className="flex items-center gap-1.5 text-[#FF6B00]">
                  <Truck className="w-4 h-4" />
                  {amountNeededForFreeShipping === 0 
                    ? '🎉 Parabéns! Tem Frete Grátis' 
                    : `Faltam ${amountNeededForFreeShipping.toLocaleString('pt-AO')} Kz para Frete Grátis!`}
                </span>
                <span className="text-[10px] text-slate-500">{progressPercent}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-[#FF6B00] to-amber-500 rounded-full transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          )}

          {/* Body List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 divide-y divide-slate-100 dark:divide-slate-800/80">
            {cartItems.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12">
                <div className="w-20 h-20 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                  <ShoppingBag className="w-10 h-10" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">Seu carrinho está vazio</h3>
                  <p className="text-xs text-slate-500 max-w-xs">
                    Explore os produtos de centenas de vendedores em Angola e adicione artigos ao seu carrinho.
                  </p>
                </div>
                <button
                  onClick={() => {
                    closeMiniCart();
                    onNavigate('/pesquisa');
                  }}
                  className="px-6 py-3 rounded-2xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-xs shadow-lg shadow-[#FF6B00]/25 transition-all"
                >
                  Explorar Catálogo ZUNGA
                </button>
              </div>
            ) : (
              cartItems.map((item) => {
                const price = item.product.preco_promocional || item.product.preco;
                const itemTotal = price * item.quantity;
                const stock = item.product.estoque !== undefined ? item.product.estoque : item.product.stock;

                return (
                  <div key={item.id} className="pt-4 first:pt-0 flex gap-3 group">
                    {/* Thumbnail */}
                    <div 
                      onClick={() => {
                        closeMiniCart();
                        onNavigate(`/produto/${item.product.slug}`);
                      }}
                      className="w-20 h-20 rounded-2xl bg-slate-100 dark:bg-slate-900 overflow-hidden flex-shrink-0 cursor-pointer border border-slate-200/60 dark:border-slate-800"
                    >
                      <img 
                        src={item.product.imagem_principal} 
                        alt={item.product.nome}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform" 
                      />
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 
                            onClick={() => {
                              closeMiniCart();
                              onNavigate(`/produto/${item.product.slug}`);
                            }}
                            className="text-xs font-bold text-slate-900 dark:text-white hover:text-[#FF6B00] cursor-pointer line-clamp-2 leading-snug"
                          >
                            {item.product.nome}
                          </h4>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="p-1 text-slate-400 hover:text-red-500 transition-colors"
                            title="Remover item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="text-[10px] text-[#FF6B00] font-semibold flex items-center gap-1 mt-0.5">
                          <Store className="w-3 h-3" />
                          <span>{item.product.store_name}</span>
                        </div>
                      </div>

                      {/* Controls & Price */}
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/60">
                        {/* Quantity Buttons */}
                        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-200/60 dark:border-slate-700">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="w-5 h-5 rounded-lg flex items-center justify-center hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-6 text-center text-xs font-black text-slate-900 dark:text-white">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            disabled={item.quantity >= stock}
                            className={`w-5 h-5 rounded-lg flex items-center justify-center transition-colors ${
                              item.quantity >= stock 
                                ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed' 
                                : 'hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        {/* Price Subtotal */}
                        <div className="text-right">
                          <div className="text-xs font-black text-[#FF6B00]">
                            {itemTotal.toLocaleString('pt-AO')} Kz
                          </div>
                          {item.quantity > 1 && (
                            <div className="text-[10px] text-slate-400">
                              ({price.toLocaleString('pt-AO')} Kz / un)
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Quick Save for Later */}
                      <div className="flex items-center gap-2 pt-1 text-[10px]">
                        <button
                          onClick={() => saveForLater(item.id)}
                          className="text-slate-500 dark:text-slate-400 hover:text-[#FF6B00] flex items-center gap-1 transition-colors"
                        >
                          <Bookmark className="w-3 h-3" />
                          <span>Guardar p/ mais tarde</span>
                        </button>
                        <span className="text-slate-300 dark:text-slate-700">•</span>
                        <button
                          onClick={() => moveToFavorites(item.id)}
                          className="text-slate-500 dark:text-slate-400 hover:text-red-500 flex items-center gap-1 transition-colors"
                        >
                          <Heart className="w-3 h-3" />
                          <span>Favoritos</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer Summary */}
          {cartItems.length > 0 && (
            <div className="p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Subtotal dos artigos ({totalItemsCount} iten{totalItemsCount > 1 ? 's' : ''})</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {subtotal.toLocaleString('pt-AO')} Kz
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Entrega Estimada (Luanda)</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    {subtotal >= freeShippingThreshold ? 'Grátis' : '1.500 Kz'}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-sm font-black">
                  <span className="text-slate-900 dark:text-white">Total Estimado</span>
                  <span className="text-xl text-[#FF6B00]">
                    {(subtotal + (subtotal >= freeShippingThreshold ? 0 : 1500)).toLocaleString('pt-AO')} Kz
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handleGoToCartPage}
                  className="py-3 px-4 rounded-2xl border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-xs transition-colors text-center"
                >
                  Ver Carrinho
                </button>

                <button
                  onClick={handleCheckoutClick}
                  className="py-3 px-4 rounded-2xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-xs shadow-lg shadow-[#FF6B00]/25 transition-all flex items-center justify-center gap-1.5"
                >
                  <span>Finalizar Compra</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center justify-center gap-2 text-[10px] text-slate-400 pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>Compra protegida com Garantia ZUNGA Protect</span>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
