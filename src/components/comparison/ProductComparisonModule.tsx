import React, { useState } from 'react';
import { Product } from '../../types/catalog';
import { useCatalog } from '../../context/CatalogContext';
import { useCart } from '../../context/CartContext';
import { 
  Columns3, 
  Plus, 
  X, 
  Check, 
  ShoppingBag, 
  Star, 
  MapPin, 
  Store, 
  Tag, 
  ShieldCheck, 
  Zap, 
  Search,
  Sparkles,
  ArrowRightLeft,
  CheckCircle2,
  Package
} from 'lucide-react';

interface ProductComparisonModuleProps {
  currentProduct: Product;
  onNavigate: (path: string) => void;
}

export const ProductComparisonModule: React.FC<ProductComparisonModuleProps> = ({
  currentProduct,
  onNavigate
}) => {
  const { products } = useCatalog();
  const { addToCart } = useCart();

  // Comparison slots (up to 3 products)
  const [selectedProducts, setSelectedProducts] = useState<Product[]>([currentProduct]);
  const [showSelectorModal, setShowSelectorModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [addedCartIds, setAddedCartIds] = useState<Record<string, boolean>>({});

  const handleAddProductToCompare = (product: Product) => {
    if (selectedProducts.length < 3 && !selectedProducts.some(p => p.id === product.id)) {
      setSelectedProducts(prev => [...prev, product]);
      setShowSelectorModal(false);
    }
  };

  const handleRemoveFromCompare = (productId: string) => {
    if (selectedProducts.length > 1) {
      setSelectedProducts(prev => prev.filter(p => p.id !== productId));
    }
  };

  const handleAddToCart = (product: Product) => {
    const res = addToCart(product, 1);
    if (res.success) {
      setAddedCartIds(prev => ({ ...prev, [product.id]: true }));
      setTimeout(() => {
        setAddedCartIds(prev => ({ ...prev, [product.id]: false }));
      }, 2000);
    }
  };

  // Filter candidate products for comparison
  const candidateProducts = products.filter(p => 
    !selectedProducts.some(sp => sp.id === p.id) &&
    (p.nome.toLowerCase().includes(searchQuery.toLowerCase()) || 
     p.marca.toLowerCase().includes(searchQuery.toLowerCase()) ||
     p.category_name?.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Find lowest price among compared products
  const lowestPrice = Math.min(...selectedProducts.map(p => p.preco_promocional || p.preco));

  return (
    <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">
      {/* Module Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-bold mb-1">
            <ArrowRightLeft className="w-3 h-3" /> Comparador Técnico ZUNGA
          </div>
          <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <span>Comparar Especificações Lado a Lado</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Selecione até 3 produtos para comparar preços, província, vendedor e estado do artigo.
          </p>
        </div>

        {selectedProducts.length < 3 && (
          <button
            onClick={() => {
              setSearchQuery('');
              setShowSelectorModal(true);
            }}
            className="px-4 py-2.5 rounded-2xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-xs shadow-lg shadow-[#FF6B00]/20 transition-all flex items-center gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Adicionar Produto para Comparar ({selectedProducts.length}/3)</span>
          </button>
        )}
      </div>

      {/* Comparison Grid Table */}
      <div className="overflow-x-auto">
        <div className={`min-w-[600px] grid grid-cols-${selectedProducts.length + 1} gap-4 text-xs`}>
          
          {/* Row 1: Products Header Cards */}
          <div className="font-bold text-slate-400 uppercase text-[10px] tracking-wider self-center space-y-1">
            <span className="block text-slate-900 dark:text-white text-sm font-black">Produtos em Comparação</span>
            <span>Até 3 artigos simultâneos</span>
          </div>

          {selectedProducts.map((p, index) => {
            const currentPrice = p.preco_promocional || p.preco;
            const isLowest = selectedProducts.length > 1 && currentPrice === lowestPrice;

            return (
              <div
                key={p.id}
                className={`p-4 rounded-2xl border transition-all relative flex flex-col justify-between space-y-3 ${
                  p.id === currentProduct.id
                    ? 'border-[#FF6B00] bg-orange-500/5 dark:bg-orange-950/20'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60'
                }`}
              >
                {/* Remove button */}
                {selectedProducts.length > 1 && (
                  <button
                    onClick={() => handleRemoveFromCompare(p.id)}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 hover:text-red-500 transition-colors"
                    title="Remover da comparação"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}

                <div className="space-y-2">
                  {p.id === currentProduct.id && (
                    <span className="inline-block px-2 py-0.5 rounded-md bg-[#FF6B00] text-white text-[9px] font-black uppercase">
                      Artigo Atual
                    </span>
                  )}

                  <div className="aspect-square w-full rounded-xl bg-white dark:bg-slate-800 overflow-hidden border border-slate-200 dark:border-slate-700">
                    <img src={p.imagem_principal} alt={p.nome} className="w-full h-full object-cover" />
                  </div>

                  <h4 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-2 leading-snug">
                    {p.nome}
                  </h4>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-200/60 dark:border-slate-800">
                  <div className="flex items-center gap-1.5">
                    <div className="font-black text-sm text-[#FF6B00]">
                      {currentPrice.toLocaleString('pt-AO')} Kz
                    </div>
                    {isLowest && (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500 text-white font-black text-[9px] uppercase">
                        Melhor Preço
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => handleAddToCart(p)}
                    className="w-full py-2 rounded-xl font-bold text-[11px] bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition-all flex items-center justify-center gap-1.5"
                  >
                    {addedCartIds[p.id] ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Adicionado!</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Comprar</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}

          {/* Row 2: Preço & Promoções */}
          <div className="font-bold text-slate-500 py-3 border-t border-slate-100 dark:border-slate-800 self-center">
            Preço & Descontos
          </div>
          {selectedProducts.map((p) => (
            <div key={p.id} className="py-3 border-t border-slate-100 dark:border-slate-800 self-center">
              <div className="font-black text-slate-900 dark:text-white text-xs">
                {(p.preco_promocional || p.preco).toLocaleString('pt-AO')} Kz
              </div>
              {p.preco_promocional && (
                <div className="text-[10px] text-slate-400 line-through">
                  {p.preco.toLocaleString('pt-AO')} Kz
                </div>
              )}
            </div>
          ))}

          {/* Row 3: Estado do Produto */}
          <div className="font-bold text-slate-500 py-3 border-t border-slate-100 dark:border-slate-800 self-center">
            Estado do Artigo
          </div>
          {selectedProducts.map((p) => (
            <div key={p.id} className="py-3 border-t border-slate-100 dark:border-slate-800 self-center">
              <span className="px-2.5 py-1 rounded-full font-extrabold text-[10px] bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                {p.estado_item === 'NOVO' ? 'Novo / Selado' : p.estado_item === 'SEMI_NOVO' ? 'Semi-Novo' : 'Usado com Garantia'}
              </span>
            </div>
          ))}

          {/* Row 4: Marca */}
          <div className="font-bold text-slate-500 py-3 border-t border-slate-100 dark:border-slate-800 self-center">
            Marca / Fabricante
          </div>
          {selectedProducts.map((p) => (
            <div key={p.id} className="py-3 border-t border-slate-100 dark:border-slate-800 self-center font-bold text-slate-900 dark:text-white">
              {p.marca || 'Genérico'}
            </div>
          ))}

          {/* Row 5: Avaliação dos Clientes */}
          <div className="font-bold text-slate-500 py-3 border-t border-slate-100 dark:border-slate-800 self-center">
            Avaliação
          </div>
          {selectedProducts.map((p) => (
            <div key={p.id} className="py-3 border-t border-slate-100 dark:border-slate-800 self-center">
              <div className="flex items-center gap-1 text-amber-500 font-bold">
                <Star className="w-3.5 h-3.5 fill-amber-500" />
                <span>{p.avaliacao_media} ({p.total_avaliacoes})</span>
              </div>
            </div>
          ))}

          {/* Row 6: Loja Vendedora */}
          <div className="font-bold text-slate-500 py-3 border-t border-slate-100 dark:border-slate-800 self-center">
            Loja Vendedora
          </div>
          {selectedProducts.map((p) => (
            <div key={p.id} className="py-3 border-t border-slate-100 dark:border-slate-800 self-center">
              <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1">
                <Store className="w-3.5 h-3.5 text-[#FF6B00]" />
                <span className="truncate">{p.store_name}</span>
              </div>
            </div>
          ))}

          {/* Row 7: Localização de Envio */}
          <div className="font-bold text-slate-500 py-3 border-t border-slate-100 dark:border-slate-800 self-center">
            Província de Origem
          </div>
          {selectedProducts.map((p) => (
            <div key={p.id} className="py-3 border-t border-slate-100 dark:border-slate-800 self-center">
              <div className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
                <MapPin className="w-3.5 h-3.5 text-red-500" />
                <span>{p.provincia}, {p.cidade}</span>
              </div>
            </div>
          ))}

          {/* Row 8: Estoque Disponível */}
          <div className="font-bold text-slate-500 py-3 border-t border-slate-100 dark:border-slate-800 self-center">
            Disponibilidade
          </div>
          {selectedProducts.map((p) => {
            const stk = p.estoque !== undefined ? p.estoque : p.stock;
            return (
              <div key={p.id} className="py-3 border-t border-slate-100 dark:border-slate-800 self-center">
                <span className={`font-bold ${stk > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>
                  {stk > 0 ? `${stk} unidades em stock` : 'Esgotado'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal for selecting additional products */}
      {showSelectorModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h4 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <ArrowRightLeft className="w-5 h-5 text-[#FF6B00]" />
                <span>Escolha um Produto para Comparar</span>
              </h4>
              <button
                onClick={() => setShowSelectorModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm"
              >
                ✕
              </button>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Pesquisar produto, marca ou categoria..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
              />
            </div>

            <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
              {candidateProducts.length > 0 ? (
                candidateProducts.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => handleAddProductToCompare(p)}
                    className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 hover:bg-orange-500/10 border border-slate-200 dark:border-slate-800 hover:border-[#FF6B00] cursor-pointer transition-all flex items-center gap-3"
                  >
                    <img src={p.imagem_principal} alt={p.nome} className="w-12 h-12 rounded-xl object-cover bg-white shrink-0" />
                    <div className="min-w-0 flex-1">
                      <h5 className="font-bold text-xs text-slate-900 dark:text-white truncate">{p.nome}</h5>
                      <div className="text-[10px] text-slate-500 flex items-center gap-2">
                        <span className="font-black text-[#FF6B00]">{(p.preco_promocional || p.preco).toLocaleString('pt-AO')} Kz</span>
                        <span>•</span>
                        <span>{p.marca}</span>
                      </div>
                    </div>
                    <button className="px-3 py-1.5 rounded-xl bg-[#FF6B00] text-white text-[11px] font-bold shrink-0">
                      Selecionar
                    </button>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-xs text-slate-400">
                  Nenhum produto disponível para comparar.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
