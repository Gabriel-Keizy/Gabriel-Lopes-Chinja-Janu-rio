import React, { useState } from 'react';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import { Breadcrumbs } from '../components/navigation/Breadcrumbs';
import { ProductCard } from '../components/search/ProductCard';
import { SEOMetaTags } from '../components/common/SEOMetaTags';
import { ProductShippingCalculator } from '../components/shipping/ProductShippingCalculator';
import { ProductComparisonModule } from '../components/comparison/ProductComparisonModule';
import { 
  Star, 
  MapPin, 
  ShieldCheck, 
  ShoppingBag, 
  Heart, 
  Share2, 
  Truck, 
  Check, 
  Store, 
  Sparkles,
  RotateCcw,
  Plus,
  Minus
} from 'lucide-react';

interface ProductDetailPageProps {
  onNavigate: (path: string) => void;
  productSlug: string;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  onNavigate,
  productSlug
}) => {
  const { getProductBySlug, products, getStoreBySlug } = useCatalog();
  const { addToCart, toggleFavoriteProduct, isProductFavorite } = useCart();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [isAdded, setIsAdded] = useState(false);

  const product = getProductBySlug(productSlug);

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-black text-slate-900 dark:text-white">Produto não encontrado</h2>
        <p className="text-xs text-slate-500">O produto solicitado pode ter sido removido ou esgotado.</p>
        <button
          onClick={() => onNavigate('/pesquisa')}
          className="px-6 py-3 rounded-2xl bg-[#FF6B00] text-white font-bold text-xs"
        >
          Voltar à Pesquisa
        </button>
      </div>
    );
  }

  const isFavorite = isProductFavorite(product.id);
  const availableStock = product.estoque !== undefined ? product.estoque : product.stock;

  const store = getStoreBySlug(product.store_id) || {
    id: product.store_id,
    nome_loja: product.store_name,
    provincia: product.provincia,
    cidade: product.cidade,
    avaliacao: 4.8,
    verificada: true
  };

  const activeImage = selectedImage || product.imagem_principal;
  const hasDiscount = Boolean(product.preco_promocional && product.preco_promocional < product.preco);
  const currentPrice = product.preco_promocional || product.preco;

  // Related products from same category or brand
  const relatedProducts = products
    .filter(p => p.id !== product.id && (p.category_id === product.category_id || p.marca === product.marca))
    .slice(0, 4);

  const handleAddToCart = () => {
    const res = addToCart(product, quantity);
    if (res.success) {
      setIsAdded(true);
      setTimeout(() => setIsAdded(false), 2500);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      <SEOMetaTags
        title={`${product.nome} em Luanda - ZUNGA`}
        description={product.descricao}
        ogImage={product.imagem_principal}
      />

      {/* Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: product.category_name || 'Categoria', path: `/categoria/${product.category_slug}` },
          { label: product.nome }
        ]}
        onNavigate={onNavigate}
      />

      {/* Main Product Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 bg-white dark:bg-[#1E293B] p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl">
        
        {/* Left Column: Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-square w-full rounded-3xl bg-slate-100 dark:bg-slate-900 overflow-hidden relative shadow-inner border border-slate-200/60 dark:border-slate-800">
            <img
              src={activeImage}
              alt={product.nome}
              className="w-full h-full object-cover"
            />
            {product.patrocinado && (
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-amber-500 text-slate-950 shadow-md">
                Patrocinado
              </span>
            )}
          </div>

          {/* Gallery Thumbnails */}
          {product.galeria && product.galeria.length > 0 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {[product.imagem_principal, ...product.galeria].map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  className={`w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all flex-shrink-0 ${
                    activeImage === img ? 'border-[#FF6B00] scale-105 shadow-md' : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <img src={img} alt={`Thumbnail ${idx}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Product Info & Buy Box */}
        <div className="space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            {/* Store & Rating Header */}
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <button
                type="button"
                onClick={() => onNavigate(`/loja/${store.slug}`)}
                className="text-[#FF6B00] hover:underline flex items-center gap-1.5 transition-all text-left"
              >
                <Store className="w-4 h-4" />
                <span>{store.nome_loja}</span>
                {store.verificada && (
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 fill-emerald-500/20" title="Vendedor Verificado" />
                )}
              </button>
              <span className="flex items-center gap-1 text-amber-500">
                <Star className="w-4 h-4 fill-amber-500" />
                {product.avaliacao_media} ({product.total_avaliacoes} avaliações)
              </span>
            </div>

            {/* Product Title */}
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-snug">
              {product.nome}
            </h1>

            {/* Brand & SKU */}
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
                Marca: {product.marca}
              </span>
              <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
                Estado: {product.estado_item}
              </span>
              <span className="text-slate-400 font-mono">
                SKU: {product.sku}
              </span>
            </div>

            {/* Price Box */}
            <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 space-y-2">
              {hasDiscount && (
                <div className="text-sm font-bold text-slate-400 line-through">
                  {product.preco.toLocaleString('pt-AO')} Kz
                </div>
              )}
              <div className="text-3xl sm:text-4xl font-black text-[#FF6B00]">
                {currentPrice.toLocaleString('pt-AO')} <span className="text-base font-bold text-slate-500">Kz</span>
              </div>
              <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 pt-1">
                <Truck className="w-4 h-4" />
                <span>Entrega disponível em {product.provincia}, {product.cidade}</span>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Descrição do Produto
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {product.descricao}
              </p>
            </div>

            {/* Dynamic Shipping Calculator */}
            <ProductShippingCalculator
              productPrice={currentPrice * quantity}
              productProvincia={product.provincia}
              storeId={product.store_id}
              storeName={store.nome_loja}
            />
          </div>

          {/* Seller Guarantee & Buy Buttons */}
          <div className="space-y-4 pt-6 border-t border-slate-100 dark:border-slate-800">
            {/* Quantity Selector Row */}
            <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  Quantidade Desejada
                </div>
                <div className="text-[10px] text-slate-500">
                  Stock disponível: {availableStock} unidades
                </div>
              </div>

              <div className="flex items-center gap-2 bg-white dark:bg-slate-800 p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-8 text-center text-sm font-black text-slate-900 dark:text-white">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity(Math.min(availableStock, quantity + 1))}
                  disabled={quantity >= availableStock}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                    quantity >= availableStock
                      ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50">
              <ShieldCheck className="w-6 h-6 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
              <div className="text-xs">
                <div className="font-bold text-emerald-900 dark:text-emerald-300">Garantia ZUNGA Protect</div>
                <div className="text-emerald-700 dark:text-emerald-400">Pagamento seguro e verificação de vendedor garantida.</div>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                type="button"
                onClick={handleAddToCart}
                className={`flex-1 py-4 rounded-2xl font-bold text-sm shadow-xl transition-all flex items-center justify-center gap-2 ${
                  isAdded
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#FF6B00] hover:bg-[#e05e00] text-white shadow-[#FF6B00]/30'
                }`}
              >
                {isAdded ? (
                  <>
                    <Check className="w-5 h-5" />
                    <span>Adicionado ao Carrinho!</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-5 h-5" />
                    <span>Adicionar ao Carrinho ({quantity}x)</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => toggleFavoriteProduct(product.id)}
                className={`p-4 rounded-2xl border transition-all ${
                  isFavorite ? 'bg-red-500 text-white border-red-500' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
                title={isFavorite ? 'Remover dos Favoritos' : 'Adicionar aos Favoritos'}
              >
                <Heart className={`w-5 h-5 ${isFavorite ? 'fill-white' : ''}`} />
              </button>
            </div>

            {/* Vendor Public Profile Highlight Card */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 shadow-md space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Vendedor Deste Produto
                </div>
                {store.verificada && (
                  <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 rounded-full flex items-center gap-1 border border-emerald-200 dark:border-emerald-800">
                    <ShieldCheck className="w-3 h-3" /> Verificado ZUNGA
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <img 
                  src={store.logo_url} 
                  alt={store.nome_loja}
                  className="w-14 h-14 rounded-2xl object-cover ring-2 ring-[#FF6B00]/20 shrink-0" 
                />
                <div className="space-y-0.5 min-w-0 flex-1">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white truncate">
                    {store.nome_loja}
                  </h4>
                  <div className="text-xs text-slate-500 flex items-center gap-2">
                    <span className="flex items-center gap-1 text-amber-500 font-bold">
                      <Star className="w-3.5 h-3.5 fill-amber-500" />
                      {store.avaliacao.toFixed(1)}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#FF6B00]" />
                      {store.provincia}, {store.cidade}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                {store.biografia || store.descricao}
              </p>

              <button
                type="button"
                onClick={() => onNavigate(`/loja/${store.slug}`)}
                className="w-full py-2.5 rounded-xl font-bold text-xs bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white transition-all flex items-center justify-center gap-2"
              >
                <Store className="w-4 h-4 text-[#FF6B00]" />
                <span>Ver Perfil Público do Vendedor</span>
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Product Comparison Module */}
      <ProductComparisonModule
        currentProduct={product}
        onNavigate={onNavigate}
      />

      {/* Related Products Section */}
      {relatedProducts.length > 0 && (
        <div className="space-y-6 pt-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-[#FF6B00]" />
                <span>Produtos Relacionados e Semelhantes</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Outros artigos populares em {product.category_name || 'mesma categoria'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map(p => (
              <ProductCard
                key={p.id}
                product={p}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
