import React, { useState, useEffect } from 'react';
import { useCart, AVAILABLE_COUPONS, PROVINCE_DELIVERY_RATES } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';
import { ProductCard } from '../components/search/ProductCard';
import { CheckoutModal } from '../components/cart/CheckoutModal';
import { Breadcrumbs } from '../components/navigation/Breadcrumbs';
import { SEOMetaTags } from '../components/common/SEOMetaTags';
import { addToast } from '../components/common/Toast';
import { 
  ShoppingBag, 
  Trash2, 
  Plus, 
  Minus, 
  Store, 
  Tag, 
  Truck, 
  ShieldCheck, 
  Heart, 
  Bookmark, 
  ArrowRight, 
  Sparkles, 
  Check, 
  MapPin,
  AlertCircle,
  RotateCcw,
  Info,
  CheckSquare,
  Square
} from 'lucide-react';

interface CartPageProps {
  onNavigate: (path: string) => void;
}

export const CartPage: React.FC<CartPageProps> = ({ onNavigate }) => {
  const { products } = useCatalog();
  const { 
    cartItems, 
    groupedByStore, 
    savedForLater, 
    removeFromCart, 
    updateQuantity, 
    toggleSelectItem, 
    toggleSelectAllStore, 
    toggleSelectAll, 
    saveForLater, 
    moveToCartFromSaved, 
    removeSavedForLater, 
    moveToFavorites,
    subtotal, 
    discountAmount, 
    shippingCost, 
    grandTotal, 
    appliedCoupon, 
    applyCoupon, 
    removeCoupon, 
    shipping, 
    updateShippingLocation,
    totalItemsCount,
    selectedItemsCount,
    allSelected
  } = useCart();

  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [selectedProvince, setSelectedProvince] = useState(shipping.province || 'Luanda');
  const [selectedMunicipality, setSelectedMunicipality] = useState(shipping.municipality || 'Luanda');
  const [selectedNeighborhood, setSelectedNeighborhood] = useState(shipping.neighborhood || 'Maianga');
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);

  // Check URL query parameters for auto-opening checkout
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('checkout') === 'true' && cartItems.length > 0) {
      setCheckoutModalOpen(true);
    }
  }, [cartItems]);

  const handleApplyCouponSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCodeInput.trim()) return;
    applyCoupon(couponCodeInput);
    setCouponCodeInput('');
  };

  const handleProvinceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newProv = e.target.value;
    setSelectedProvince(newProv);
    updateShippingLocation(newProv, selectedMunicipality, selectedNeighborhood);
  };

  // Recommended products (first 4 items in catalog)
  const recommendedProducts = products.slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SEOMetaTags
        title="Carrinho de Compras ZUNGA - Comprar. Vender. Crescer."
        description="Gerir produtos no carrinho de compras, calcular frete para Angola, aplicar cupões promocionais e finalizar a sua encomenda em segurança."
      />

      {/* Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: 'Carrinho de Compras' }
        ]}
        onNavigate={onNavigate}
      />

      {/* Page Title Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#FF6B00] text-white flex items-center justify-center shadow-lg shadow-[#FF6B00]/25">
              <ShoppingBag className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                <span>Carrinho de Compras</span>
                {totalItemsCount > 0 && (
                  <span className="px-3 py-1 rounded-full bg-orange-100 dark:bg-orange-950 text-[#FF6B00] text-xs font-bold">
                    {totalItemsCount} iten{totalItemsCount > 1 ? 's' : ''}
                  </span>
                )}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Seus artigos organizados por loja com simulação de frete e cupões promocionais
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={() => onNavigate('/pesquisa')}
          className="px-5 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 hover:border-[#FF6B00] text-slate-700 dark:text-slate-200 font-bold text-xs transition-colors flex items-center gap-2 self-start md:self-auto"
        >
          <RotateCcw className="w-4 h-4 text-[#FF6B00]" />
          <span>Continuar Comprando</span>
        </button>
      </div>

      {/* Empty State View */}
      {cartItems.length === 0 ? (
        <div className="bg-white dark:bg-[#1E293B] rounded-3xl border border-slate-200/80 dark:border-slate-800 p-12 text-center space-y-6 shadow-xl">
          <div className="w-24 h-24 rounded-full bg-orange-50 dark:bg-orange-950/40 text-[#FF6B00] flex items-center justify-center mx-auto shadow-inner">
            <ShoppingBag className="w-12 h-12" />
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">
              O seu carrinho está vazio
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Descubra milhares de ofertas de tecnologia, moda, eletrodomésticos e produtos locais de vendedores em Luanda e em todas as províncias de Angola.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <button
              onClick={() => onNavigate('/pesquisa')}
              className="px-8 py-4 rounded-2xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-xs shadow-xl shadow-[#FF6B00]/25 transition-all flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Explorar Catálogo ZUNGA</span>
            </button>
          </div>

          {/* Saved for Later Section if any */}
          {savedForLater.length > 0 && (
            <div className="pt-12 border-t border-slate-100 dark:border-slate-800 text-left space-y-4">
              <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-[#FF6B00]" />
                <span>Guardados para Mais Tarde ({savedForLater.length})</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {savedForLater.map((saved) => (
                  <div key={saved.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex gap-3">
                    <img src={saved.product.imagem_principal} alt={saved.product.nome} className="w-16 h-16 rounded-xl object-cover" />
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="text-xs font-bold text-slate-900 dark:text-white truncate">{saved.product.nome}</div>
                      <div className="text-xs font-black text-[#FF6B00]">
                        {(saved.product.preco_promocional || saved.product.preco).toLocaleString('pt-AO')} Kz
                      </div>
                      <button
                        onClick={() => moveToCartFromSaved(saved.id)}
                        className="text-[11px] font-bold text-[#FF6B00] hover:underline"
                      >
                        Mover para o Carrinho
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Full Cart Grid */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column (8 cols): Store Groups & Items */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Global Select All Bar */}
            <div className="bg-white dark:bg-[#1E293B] p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex items-center justify-between shadow-sm">
              <button
                onClick={toggleSelectAll}
                className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-[#FF6B00] transition-colors"
              >
                {allSelected ? (
                  <CheckSquare className="w-5 h-5 text-[#FF6B00]" />
                ) : (
                  <Square className="w-5 h-5 text-slate-400" />
                )}
                <span>Seleccionar Todos os Produtos ({totalItemsCount})</span>
              </button>

              <span className="text-xs text-slate-500">
                {selectedItemsCount} artigo{selectedItemsCount > 1 ? 's' : ''} seleccionado{selectedItemsCount > 1 ? 's' : ''}
              </span>
            </div>

            {/* Store Groups Loop */}
            {groupedByStore.map((group) => (
              <div 
                key={group.storeId}
                className="bg-white dark:bg-[#1E293B] rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-md overflow-hidden"
              >
                {/* Store Header */}
                <div className="p-4 bg-slate-50/80 dark:bg-slate-900/60 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => toggleSelectAllStore(group.storeId)}
                      className="text-slate-400 hover:text-[#FF6B00]"
                      title="Seleccionar todos os itens desta loja"
                    >
                      {group.allSelected ? (
                        <CheckSquare className="w-4 h-4 text-[#FF6B00]" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400" />
                      )}
                    </button>

                    <div className="flex items-center gap-2">
                      <Store className="w-4 h-4 text-[#FF6B00]" />
                      <span className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                        Vendedor: {group.storeName}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold">
                        Vendedor Verificado
                      </span>
                    </div>
                  </div>

                  <div className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{group.province}, {group.cidade}</span>
                  </div>
                </div>

                {/* Store Items List */}
                <div className="divide-y divide-slate-100 dark:divide-slate-800/80 p-4 sm:p-6 space-y-6">
                  {group.items.map((item) => {
                    const price = item.product.preco_promocional || item.product.preco;
                    const itemTotal = price * item.quantity;
                    const availableStock = item.product.estoque !== undefined ? item.product.estoque : item.product.stock;
                    const hasDiscount = Boolean(item.product.preco_promocional && item.product.preco_promocional < item.product.preco);

                    return (
                      <div key={item.id} className="pt-6 first:pt-0 flex flex-col sm:flex-row gap-4 group">
                        
                        {/* Checkbox + Image */}
                        <div className="flex items-start gap-3">
                          <button
                            onClick={() => toggleSelectItem(item.id)}
                            className="mt-2 text-slate-400 hover:text-[#FF6B00] flex-shrink-0"
                          >
                            {item.selected ? (
                              <CheckSquare className="w-5 h-5 text-[#FF6B00]" />
                            ) : (
                              <Square className="w-5 h-5 text-slate-400" />
                            )}
                          </button>

                          <div 
                            onClick={() => onNavigate(`/produto/${item.product.slug}`)}
                            className="w-24 h-24 rounded-2xl bg-slate-100 dark:bg-slate-900 overflow-hidden flex-shrink-0 cursor-pointer border border-slate-200/80 dark:border-slate-800 relative group-hover:border-[#FF6B00]/40 transition-colors"
                          >
                            <img
                              src={item.product.imagem_principal}
                              alt={item.product.nome}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                          </div>
                        </div>

                        {/* Middle Details */}
                        <div className="flex-1 min-w-0 space-y-2">
                          <div>
                            <h3 
                              onClick={() => onNavigate(`/produto/${item.product.slug}`)}
                              className="text-sm font-bold text-slate-900 dark:text-white hover:text-[#FF6B00] cursor-pointer line-clamp-2 leading-snug"
                            >
                              {item.product.nome}
                            </h3>

                            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400 mt-1">
                              <span>Marca: <strong className="text-slate-700 dark:text-slate-300">{item.product.marca}</strong></span>
                              <span>•</span>
                              <span>Estado: <strong className="text-slate-700 dark:text-slate-300">{item.product.estado_item}</strong></span>
                              <span>•</span>
                              <span>SKU: {item.product.sku}</span>
                            </div>
                          </div>

                          {/* Stock Status Badge */}
                          <div className="flex items-center gap-2 text-[11px]">
                            {availableStock > 5 ? (
                              <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                                <Check className="w-3.5 h-3.5" /> Em Stock ({availableStock} disponíveis)
                              </span>
                            ) : (
                              <span className="text-amber-600 dark:text-amber-400 font-bold flex items-center gap-1">
                                <AlertCircle className="w-3.5 h-3.5" /> Últimas {availableStock} unidades disponíveis!
                              </span>
                            )}
                          </div>

                          {/* Actions Bar */}
                          <div className="flex flex-wrap items-center gap-4 pt-2 text-xs">
                            <button
                              onClick={() => saveForLater(item.id)}
                              className="text-slate-500 hover:text-[#FF6B00] font-semibold flex items-center gap-1 transition-colors"
                            >
                              <Bookmark className="w-3.5 h-3.5 text-[#FF6B00]" />
                              <span>Guardar para mais tarde</span>
                            </button>

                            <button
                              onClick={() => moveToFavorites(item.id)}
                              className="text-slate-500 hover:text-red-500 font-semibold flex items-center gap-1 transition-colors"
                            >
                              <Heart className="w-3.5 h-3.5 text-red-500" />
                              <span>Mover para Favoritos</span>
                            </button>

                            <button
                              onClick={() => removeFromCart(item.id)}
                              className="text-slate-400 hover:text-red-600 font-semibold flex items-center gap-1 transition-colors ml-auto sm:ml-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remover</span>
                            </button>
                          </div>
                        </div>

                        {/* Right Quantity & Unit Price */}
                        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
                          {/* Unit price */}
                          <div className="text-right">
                            <div className="text-lg font-black text-[#FF6B00]">
                              {itemTotal.toLocaleString('pt-AO')} Kz
                            </div>
                            {hasDiscount && (
                              <div className="text-xs text-slate-400 line-through">
                                {(item.product.preco * item.quantity).toLocaleString('pt-AO')} Kz
                              </div>
                            )}
                            <div className="text-[10px] text-slate-400">
                              {price.toLocaleString('pt-AO')} Kz / un
                            </div>
                          </div>

                          {/* Quantity Selector */}
                          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl border border-slate-200/80 dark:border-slate-700">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="w-7 h-7 rounded-xl flex items-center justify-center hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>

                            <span className="w-8 text-center text-xs font-black text-slate-900 dark:text-white">
                              {item.quantity}
                            </span>

                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              disabled={item.quantity >= availableStock}
                              className={`w-7 h-7 rounded-xl flex items-center justify-center transition-colors ${
                                item.quantity >= availableStock
                                  ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed'
                                  : 'hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                              }`}
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                      </div>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Save For Later Card */}
            {savedForLater.length > 0 && (
              <div className="bg-white dark:bg-[#1E293B] rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-md space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <Bookmark className="w-5 h-5 text-[#FF6B00]" />
                    <span>Guardado para Mais Tarde ({savedForLater.length})</span>
                  </h3>
                  <span className="text-xs text-slate-500">
                    Artigos reservados temporariamente
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {savedForLater.map((saved) => (
                    <div 
                      key={saved.id}
                      className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex gap-3 items-center"
                    >
                      <img 
                        src={saved.product.imagem_principal} 
                        alt={saved.product.nome}
                        className="w-16 h-16 rounded-xl object-cover" 
                      />
                      <div className="flex-1 min-w-0 space-y-1">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {saved.product.nome}
                        </h4>
                        <div className="text-xs font-black text-[#FF6B00]">
                          {(saved.product.preco_promocional || saved.product.preco).toLocaleString('pt-AO')} Kz
                        </div>
                        <div className="flex items-center gap-3 pt-1 text-[11px]">
                          <button
                            onClick={() => moveToCartFromSaved(saved.id)}
                            className="font-bold text-[#FF6B00] hover:underline"
                          >
                            Mover para o Carrinho
                          </button>
                          <button
                            onClick={() => removeSavedForLater(saved.id)}
                            className="text-slate-400 hover:text-red-500"
                          >
                            Eliminar
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* Right Column (4 cols): Order Summary, Coupons, Shipping */}
          <div className="lg:col-span-4 space-y-6 sticky top-24">
            
            {/* Order Summary Panel */}
            <div className="bg-white dark:bg-[#1E293B] rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xl space-y-6">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Resumo da Compra
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedItemsCount} iten{selectedItemsCount > 1 ? 's' : ''} seleccionado{selectedItemsCount > 1 ? 's' : ''} para liquidação
                </p>
              </div>

              {/* Numbers breakdown */}
              <div className="space-y-3 text-xs">
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Subtotal</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {subtotal.toLocaleString('pt-AO')} Kz
                  </span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-medium">
                    <span className="flex items-center gap-1">
                      <Tag className="w-3.5 h-3.5" /> Desconto ({appliedCoupon?.code})
                    </span>
                    <span className="font-bold">-{discountAmount.toLocaleString('pt-AO')} Kz</span>
                  </div>
                )}

                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span className="flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-[#FF6B00]" /> Taxa de Entrega ({shipping.province})
                  </span>
                  <span className="font-bold">
                    {shippingCost === 0 ? (
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">Grátis</span>
                    ) : (
                      `${shippingCost.toLocaleString('pt-AO')} Kz`
                    )}
                  </span>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-base font-black">
                  <span className="text-slate-900 dark:text-white">Total Geral</span>
                  <span className="text-2xl text-[#FF6B00]">
                    {grandTotal.toLocaleString('pt-AO')} <span className="text-xs font-bold text-slate-400">Kz</span>
                  </span>
                </div>
              </div>

              {/* Primary Action Button */}
              <button
                onClick={() => {
                  if (selectedItemsCount === 0) {
                    addToast('warning', 'Seleccione Produtos', 'Seleccione pelo menos um produto para continuar.');
                    return;
                  }
                  onNavigate('/checkout');
                }}
                className="w-full py-4 rounded-2xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-sm shadow-xl shadow-[#FF6B00]/30 transition-all flex items-center justify-center gap-2 group"
              >
                <span>Finalizar Compra</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400 text-center">
                <ShieldCheck className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                <span>Garantia de Devolução & Protecção ZUNGA Protect</span>
              </div>
            </div>

            {/* Coupons & Promo Codes Panel */}
            <div className="bg-white dark:bg-[#1E293B] rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-md space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-[#FF6B00]" />
                <span>Cupões de Desconto</span>
              </h4>

              {appliedCoupon ? (
                <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-black text-emerald-900 dark:text-emerald-300 flex items-center gap-1.5">
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span>{appliedCoupon.code}</span>
                    </div>
                    <div className="text-[10px] text-emerald-700 dark:text-emerald-400">
                      {appliedCoupon.description}
                    </div>
                  </div>
                  <button
                    onClick={removeCoupon}
                    className="text-xs text-red-500 hover:underline font-bold"
                  >
                    Remover
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCouponSubmit} className="flex gap-2">
                  <input
                    type="text"
                    value={couponCodeInput}
                    onChange={(e) => setCouponCodeInput(e.target.value)}
                    placeholder="Ex: ZUNGA10"
                    className="flex-1 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs uppercase font-mono font-bold text-slate-900 dark:text-white"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-700 text-white font-bold text-xs hover:bg-[#FF6B00] transition-colors"
                  >
                    Aplicar
                  </button>
                </form>
              )}

              {/* Quick Coupon Test Pills */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Cupões Disponíveis (Clique para testar):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {AVAILABLE_COUPONS.map((c) => (
                    <button
                      key={c.code}
                      onClick={() => applyCoupon(c.code)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-orange-100 dark:hover:bg-orange-950 text-slate-700 dark:text-slate-300 hover:text-[#FF6B00] text-[10px] font-bold transition-colors border border-slate-200 dark:border-slate-700"
                    >
                      {c.code}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Delivery Simulation Panel */}
            <div className="bg-white dark:bg-[#1E293B] rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-md space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[#FF6B00]" />
                <span>Simulação de Entrega</span>
              </h4>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Província de Destino
                  </label>
                  <select
                    value={selectedProvince}
                    onChange={handleProvinceChange}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                  >
                    {Object.keys(PROVINCE_DELIVERY_RATES).map((prov) => (
                      <option key={prov} value={prov}>
                        {prov} ({PROVINCE_DELIVERY_RATES[prov].cost.toLocaleString('pt-AO')} Kz)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="flex justify-between font-bold text-slate-800 dark:text-slate-200">
                    <span>Prazo Estimado:</span>
                    <span className="text-[#FF6B00]">{shipping.estimatedDays}</span>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Custo Estimado:</span>
                    <span>{shipping.estimatedCost.toLocaleString('pt-AO')} Kz</span>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* Recommended Products Carousel/Grid */}
      {recommendedProducts.length > 0 && (
        <div className="pt-8 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-[#FF6B00]" />
                <span>Recomendados Para Si</span>
              </h2>
              <p className="text-xs text-slate-500">
                Aproveite o mesmo envio adicionando estes artigos ao seu carrinho
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {recommendedProducts.map((prod) => (
              <ProductCard
                key={prod.id}
                product={prod}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={checkoutModalOpen}
        onClose={() => setCheckoutModalOpen(false)}
        onNavigate={onNavigate}
      />
    </div>
  );
};
