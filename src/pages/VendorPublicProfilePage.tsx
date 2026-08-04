import React, { useState } from 'react';
import { useCatalog } from '../context/CatalogContext';
import { useAuth } from '../context/AuthContext';
import { ProductCard } from '../components/search/ProductCard';
import { SEOMetaTags } from '../components/common/SEOMetaTags';
import { Breadcrumbs } from '../components/navigation/Breadcrumbs';
import { 
  Store as StoreIcon, 
  MapPin, 
  ShieldCheck, 
  Star, 
  Phone, 
  MessageSquare, 
  Share2, 
  Heart, 
  Sparkles, 
  Search, 
  CheckCircle2, 
  Clock, 
  Mail, 
  Instagram, 
  Facebook, 
  Building2, 
  Calendar, 
  Award, 
  Filter, 
  ArrowUpDown,
  ExternalLink,
  Edit3
} from 'lucide-react';
import { motion } from 'motion/react';

interface VendorPublicProfilePageProps {
  storeSlug: string;
  onNavigate: (path: string) => void;
}

export const VendorPublicProfilePage: React.FC<VendorPublicProfilePageProps> = ({
  storeSlug,
  onNavigate
}) => {
  const { getStoreBySlug, getStoreProducts, products } = useCatalog();
  const { user, addToast } = useAuth();

  const [activeTab, setActiveTab] = useState<'destaques' | 'catalogo' | 'avaliacoes'>('destaques');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('TODAS');
  const [sortBy, setSortBy] = useState<'relevancia' | 'menor_preco' | 'maior_preco' | 'maior_avaliacao'>('relevancia');
  const [isFollowing, setIsFollowing] = useState(false);

  const store = getStoreBySlug(storeSlug);

  if (!store) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-orange-100 dark:bg-orange-950/50 text-[#FF6B00] flex items-center justify-center">
          <StoreIcon className="w-10 h-10" />
        </div>
        <h2 className="text-3xl font-black text-slate-900 dark:text-white">Perfil de Vendedor não Encontrado</h2>
        <p className="text-sm text-slate-500 max-w-md mx-auto">
          O perfil do vendedor solicitado não existe ou pode ter sido alterado. Explore outras lojas disponíveis no ZUNGA.
        </p>
        <button
          onClick={() => onNavigate('/pesquisa')}
          className="px-8 py-3.5 rounded-2xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-xs shadow-lg shadow-[#FF6B00]/25 transition-all"
        >
          Voltar às Compras
        </button>
      </div>
    );
  }

  // Get store's products
  const storeProducts = getStoreProducts(store.id);

  // Check if current user is owner of this store
  const isOwner = user && (user.id === store.owner_id || user.nome_loja === store.nome_loja || user.tipo === 'admin');

  // Featured Products
  const featuredProductIds = store.featured_product_ids || [];
  const featuredProducts = storeProducts.filter(p => featuredProductIds.includes(p.id) || p.produto_destacado).slice(0, 4);
  const displayFeatured = featuredProducts.length > 0 ? featuredProducts : storeProducts.slice(0, 4);

  // Filtered store catalog
  const filteredProducts = storeProducts.filter(p => {
    const matchesQuery = p.nome.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         p.descricao.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'TODAS' || p.category_name === selectedCategory || p.categoria_principal === selectedCategory;
    return matchesQuery && matchesCategory;
  }).sort((a, b) => {
    if (sortBy === 'menor_preco') return (a.preco_promocional || a.preco) - (b.preco_promocional || b.preco);
    if (sortBy === 'maior_preco') return (b.preco_promocional || b.preco) - (a.preco_promocional || a.preco);
    if (sortBy === 'maior_avaliacao') return b.avaliacao_media - a.avaliacao_media;
    return b.vendas_count - a.vendas_count;
  });

  // Extract unique categories in this store
  const storeCategories = Array.from(new Set(storeProducts.map(p => p.category_name || store.categoria_principal).filter(Boolean)));

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    addToast('success', 'Link Copiado!', 'O link do perfil do vendedor foi copiado para a área de transferência.');
  };

  const handleToggleFollow = () => {
    setIsFollowing(!isFollowing);
    if (!isFollowing) {
      addToast('success', 'Loja Seguida!', `Passou a seguir a loja ${store.nome_loja}.`);
    } else {
      addToast('info', 'Deixou de Seguir', `Deixou de seguir a loja ${store.nome_loja}.`);
    }
  };

  const handleWhatsAppContact = () => {
    const phone = store.whatsapp || store.telefone || '923000000';
    const message = encodeURIComponent(`Olá ${store.nome_loja}! Vi o vosso perfil no ZUNGA e gostaria de obter mais informações.`);
    window.open(`https://wa.me/244${phone.replace(/\D/g, '')}?text=${message}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#121824] pb-16">
      <SEOMetaTags
        title={`${store.nome_loja} - Vendedor no ZUNGA Angola`}
        description={store.biografia || store.descricao}
        ogImage={store.banner_url || store.logo_url}
      />

      {/* Header Breadcrumbs Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-2">
        <Breadcrumbs
          items={[
            { label: 'Pesquisa de Vendedores', path: '/pesquisa' },
            { label: store.nome_loja }
          ]}
          onNavigate={onNavigate}
        />
      </div>

      {/* Store Banner & Cover Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-900">
          {/* Banner Image */}
          <div className="h-48 sm:h-72 w-full relative">
            <img 
              src={store.banner_url || 'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?auto=format&fit=crop&q=80&w=1200'} 
              alt={store.nome_loja}
              className="w-full h-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
          </div>

          {/* Store Profile Info Overlay */}
          <div className="p-6 sm:p-8 relative -mt-16 sm:-mt-20 flex flex-col md:flex-row items-start md:items-end justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-5">
              {/* Logo Avatar */}
              <div className="relative group">
                <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-3xl p-1 bg-white dark:bg-slate-900 shadow-2xl ring-4 ring-white/20 overflow-hidden">
                  <img 
                    src={store.logo_url || 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&q=80&w=300'} 
                    alt={store.nome_loja}
                    className="w-full h-full object-cover rounded-2xl"
                  />
                </div>
                {store.verificada && (
                  <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-white p-1.5 rounded-full ring-4 ring-slate-900 shadow-lg" title="Vendedor Verificado pelo ZUNGA">
                    <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                )}
              </div>

              {/* Title & Badge */}
              <div className="space-y-2 text-white">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#FF6B00] text-white text-[10px] font-bold uppercase tracking-wider">
                    {store.categoria_principal || 'Loja Oficial'}
                  </span>
                  {store.verificada && (
                    <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Vendedor Certificado
                    </span>
                  )}
                </div>

                <h1 className="text-2xl sm:text-4xl font-black tracking-tight drop-shadow-md">
                  {store.nome_loja}
                </h1>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 font-medium">
                  <span className="flex items-center gap-1 text-amber-400 font-bold">
                    <Star className="w-4 h-4 fill-amber-400" />
                    {store.avaliacao.toFixed(1)} <span className="text-slate-300 font-normal">({store.total_avaliacoes || 86} avaliações)</span>
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#FF6B00]" />
                    {store.provincia}, {store.cidade}
                  </span>
                  {store.ano_fundacao && (
                    <>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        No ZUNGA desde {store.ano_fundacao}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              {isOwner ? (
                <button
                  onClick={() => onNavigate('/dashboard-vendedor')}
                  className="w-full sm:w-auto px-6 py-3.5 rounded-2xl font-bold text-xs bg-[#FF6B00] hover:bg-[#e05e00] text-white shadow-xl shadow-[#FF6B00]/30 transition-all flex items-center justify-center gap-2"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>Gerir Perfil da Loja</span>
                </button>
              ) : (
                <>
                  <button
                    onClick={handleWhatsAppContact}
                    className="flex-1 sm:flex-none px-6 py-3.5 rounded-2xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center gap-2"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Contactar via WhatsApp</span>
                  </button>

                  <button
                    onClick={handleToggleFollow}
                    className={`px-5 py-3.5 rounded-2xl font-bold text-xs transition-all flex items-center gap-2 ${
                      isFollowing
                        ? 'bg-slate-800 text-slate-200 border border-slate-700'
                        : 'bg-white/10 hover:bg-white/20 text-white backdrop-blur-md border border-white/20'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isFollowing ? 'fill-red-500 text-red-500' : ''}`} />
                    <span>{isFollowing ? 'A Seguir' : 'Seguir Loja'}</span>
                  </button>

                  <button
                    onClick={handleShare}
                    className="p-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white backdrop-blur-md border border-white/20 transition-all"
                    title="Partilhar Perfil"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-slate-800 bg-slate-950/80 text-white text-xs py-4 px-6 border-t border-slate-800/80">
            <div className="p-2 text-center">
              <div className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Catálogo Ativo</div>
              <div className="text-base font-black text-white mt-0.5">{storeProducts.length} Produtos</div>
            </div>
            <div className="p-2 text-center">
              <div className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Garantia ZUNGA</div>
              <div className="text-base font-black text-emerald-400 mt-0.5 flex items-center justify-center gap-1">
                <ShieldCheck className="w-4 h-4" /> Protegido
              </div>
            </div>
            <div className="p-2 text-center">
              <div className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Atendimento</div>
              <div className="text-base font-black text-amber-400 mt-0.5 flex items-center justify-center gap-1">
                <Clock className="w-4 h-4" /> &lt; 1 Horas
              </div>
            </div>
            <div className="p-2 text-center">
              <div className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Avaliação Média</div>
              <div className="text-base font-black text-white mt-0.5 flex items-center justify-center gap-1">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" /> {store.avaliacao.toFixed(1)} / 5.0
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs Header */}
        <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('destaques')}
            className={`px-6 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'destaques'
                ? 'bg-[#FF6B00] text-white shadow-lg shadow-[#FF6B00]/25'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Destaques & Biografia</span>
          </button>

          <button
            onClick={() => setActiveTab('catalogo')}
            className={`px-6 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'catalogo'
                ? 'bg-[#FF6B00] text-white shadow-lg shadow-[#FF6B00]/25'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800'
            }`}
          >
            <StoreIcon className="w-4 h-4" />
            <span>Catálogo Completo ({storeProducts.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('avaliacoes')}
            className={`px-6 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'avaliacoes'
                ? 'bg-[#FF6B00] text-white shadow-lg shadow-[#FF6B00]/25'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800'
            }`}
          >
            <Star className="w-4 h-4" />
            <span>Avaliações dos Clientes ({store.total_avaliacoes || 86})</span>
          </button>
        </div>

        {/* TAB 1: DESTAQUES & BIOGRAFIA */}
        {activeTab === 'destaques' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Biography & Contacts Card */}
            <div className="space-y-6">
              {/* About / Bio Box */}
              <div className="bg-white dark:bg-[#1E293B] p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-lg space-y-4">
                <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Award className="w-5 h-5 text-[#FF6B00]" />
                  <span>Sobre a Loja & História</span>
                </h3>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {store.biografia || store.descricao || 'Nenhuma biografia fornecida pelo vendedor ainda.'}
                </p>

                {store.horario_funcionamento && (
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300">
                    <Clock className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">Horário de Atendimento</div>
                      <div>{store.horario_funcionamento}</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Location & Direct Contact Card */}
              <div className="bg-white dark:bg-[#1E293B] p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-lg space-y-4">
                <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-[#FF6B00]" />
                  <span>Localização e Contactos</span>
                </h3>

                <div className="space-y-3 text-xs">
                  {store.morada && (
                    <div className="flex items-start gap-3 text-slate-600 dark:text-slate-300">
                      <MapPin className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">Endereço Físico</div>
                        <div>{store.morada}</div>
                      </div>
                    </div>
                  )}

                  {store.telefone && (
                    <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                      <Phone className="w-4 h-4 text-emerald-500 shrink-0" />
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white">Telefone: </span>
                        <span>{store.telefone}</span>
                      </div>
                    </div>
                  )}

                  {store.email && (
                    <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                      <Mail className="w-4 h-4 text-blue-500 shrink-0" />
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white">Email: </span>
                        <span>{store.email}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Social links */}
                {(store.instagram || store.facebook) && (
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3">
                    {store.instagram && (
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-pink-50 dark:bg-pink-950/40 text-pink-600 dark:text-pink-400 font-bold text-xs">
                        <Instagram className="w-3.5 h-3.5" /> {store.instagram}
                      </span>
                    )}
                    {store.facebook && (
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-bold text-xs">
                        <Facebook className="w-3.5 h-3.5" /> {store.facebook}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Featured Products Grid */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <Sparkles className="w-6 h-6 text-[#FF6B00]" />
                    <span>Produtos em Destaque da Loja</span>
                  </h2>
                  <p className="text-xs text-slate-500">
                    Artigos selecionados e recomendados por {store.nome_loja}
                  </p>
                </div>

                <button
                  onClick={() => setActiveTab('catalogo')}
                  className="text-xs font-bold text-[#FF6B00] hover:underline flex items-center gap-1"
                >
                  <span>Ver Todos ({storeProducts.length})</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {displayFeatured.map(product => (
                  <div key={product.id} className="relative group">
                    <div className="absolute top-3 left-3 z-10 px-3 py-1 rounded-full bg-[#FF6B00] text-white text-[10px] font-bold shadow-md flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Destaque da Loja
                    </div>
                    <ProductCard
                      product={product}
                      onNavigate={onNavigate}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: FULL CATALOG */}
        {activeTab === 'catalogo' && (
          <div className="space-y-6">
            {/* Filter & Search Toolbar */}
            <div className="p-4 rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 shadow-md flex flex-col md:flex-row items-center justify-between gap-4">
              {/* Search Bar */}
              <div className="relative w-full md:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Pesquisar na loja ${store.nome_loja}...`}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[#FF6B00]"
                />
              </div>

              {/* Category Pills & Sorting */}
              <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                {/* Category Selector */}
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
                >
                  <option value="TODAS">Todas as Categorias</option>
                  {storeCategories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>

                {/* Sort selector */}
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
                >
                  <option value="relevancia">Mais Populares</option>
                  <option value="menor_preco">Menor Preço</option>
                  <option value="maior_preco">Maior Preço</option>
                  <option value="maior_avaliacao">Melhor Avaliados</option>
                </select>
              </div>
            </div>

            {/* Catalog Grid */}
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {filteredProducts.map(p => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    onNavigate={onNavigate}
                  />
                ))}
              </div>
            ) : (
              <div className="p-12 text-center bg-white dark:bg-[#1E293B] rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
                <Filter className="w-8 h-8 text-slate-400 mx-auto" />
                <h3 className="font-bold text-slate-900 dark:text-white text-base">Nenhum produto encontrado</h3>
                <p className="text-xs text-slate-500">Tente ajustar a sua pesquisa ou os filtros selecionados.</p>
                <button
                  onClick={() => { setSearchQuery(''); setSelectedCategory('TODAS'); }}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold"
                >
                  Limpar Filtros
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: REVIEWS & GUARANTEE */}
        {activeTab === 'avaliacoes' && (
          <div className="space-y-8">
            {/* Rating Overview Header */}
            <div className="bg-white dark:bg-[#1E293B] p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-lg flex flex-col md:flex-row items-center gap-8">
              <div className="text-center md:text-left space-y-2 shrink-0">
                <div className="text-5xl font-black text-slate-900 dark:text-white">
                  {store.avaliacao.toFixed(1)}
                </div>
                <div className="flex items-center justify-center md:justify-start gap-1 text-amber-400">
                  {[1, 2, 3, 4, 5].map(star => (
                    <Star key={star} className={`w-5 h-5 ${star <= Math.round(store.avaliacao) ? 'fill-amber-400' : 'text-slate-300 dark:text-slate-700'}`} />
                  ))}
                </div>
                <div className="text-xs text-slate-500 font-bold">
                  Com base em {store.total_avaliacoes || 86} opiniões verificadas
                </div>
              </div>

              <div className="flex-1 w-full space-y-2 border-t md:border-t-0 md:border-l border-slate-100 dark:border-slate-800 pt-6 md:pt-0 md:pl-8 text-xs">
                <div className="flex items-center gap-3">
                  <span className="w-12 font-bold text-slate-700 dark:text-slate-300">5 Estrelas</span>
                  <div className="flex-1 h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full w-[88%]" />
                  </div>
                  <span className="w-10 text-right font-bold text-slate-500">88%</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-12 font-bold text-slate-700 dark:text-slate-300">4 Estrelas</span>
                  <div className="flex-1 h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div className="h-full bg-emerald-400 rounded-full w-[9%]" />
                  </div>
                  <span className="w-10 text-right font-bold text-slate-500">9%</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-12 font-bold text-slate-700 dark:text-slate-300">3 Estrelas</span>
                  <div className="flex-1 h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div className="h-full bg-amber-400 rounded-full w-[3%]" />
                  </div>
                  <span className="w-10 text-right font-bold text-slate-500">3%</span>
                </div>
              </div>
            </div>

            {/* Testimonial List */}
            <div className="space-y-4">
              <h3 className="text-lg font-black text-slate-900 dark:text-white">Últimas Avaliações Verificadas</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  {
                    nome: 'António Camassoko',
                    cidade: 'Luanda',
                    data: 'Há 3 dias',
                    rating: 5,
                    comentario: 'Excelente atendimento! Produto entregue no mesmo dia com fatura e garantia selada. Recomendo fortemente esta loja.'
                  },
                  {
                    nome: 'Julieta Neves',
                    cidade: 'Benguela',
                    data: 'Há 1 semana',
                    rating: 5,
                    comentario: 'Comprei online e recebi no Huambo perfeitamente embalado. Resposta súper rápida no WhatsApp.'
                  },
                  {
                    nome: 'Mateus Gaspar',
                    cidade: 'Huambo',
                    data: 'Há 2 semanas',
                    rating: 5,
                    comentario: 'Produtos de altíssima qualidade e preços muito competitivos no ZUNGA.'
                  }
                ].map((rev, idx) => (
                  <div key={idx} className="p-5 rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 space-y-2 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div className="font-bold text-xs text-slate-900 dark:text-white">{rev.nome}</div>
                      <div className="text-[10px] text-slate-400">{rev.data}</div>
                    </div>
                    <div className="flex items-center gap-1 text-amber-400">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                      ))}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{rev.comentario}</p>
                    <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 pt-1">
                      <CheckCircle2 className="w-3 h-3" /> Compra Verificada em {rev.cidade}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
