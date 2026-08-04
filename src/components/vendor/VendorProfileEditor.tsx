import React, { useState } from 'react';
import { useCatalog } from '../../context/CatalogContext';
import { useAuth } from '../../context/AuthContext';
import { Store } from '../../types/catalog';
import { 
  Store as StoreIcon, 
  Sparkles, 
  Image as ImageIcon, 
  MapPin, 
  Phone, 
  Mail, 
  Instagram, 
  Facebook, 
  Save, 
  ExternalLink, 
  CheckCircle2, 
  Star, 
  Clock, 
  Plus, 
  Trash2, 
  Upload, 
  Building2 
} from 'lucide-react';

interface VendorProfileEditorProps {
  onNavigate: (path: string) => void;
}

const PRESET_BANNERS = [
  { label: 'Electrónica & Tech', url: 'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?auto=format&fit=crop&q=80&w=1200' },
  { label: 'Energia Solar & Indústria', url: 'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?auto=format&fit=crop&q=80&w=1200' },
  { label: 'Moda & Luxo', url: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&q=80&w=1200' },
  { label: 'Casa & Decoração', url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=1200' },
  { label: 'Supermercado & Frescos', url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1200' }
];

const PRESET_LOGOS = [
  { label: 'Tech Store', url: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&q=80&w=300' },
  { label: 'Solar & Power', url: 'https://images.unsplash.com/photo-1509391365360-2e959784a276?auto=format&fit=crop&q=80&w=300' },
  { label: 'Boutique Moda', url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=300' },
  { label: 'Móveis & Design', url: 'https://images.unsplash.com/photo-1556020685-ae41abfc9365?auto=format&fit=crop&q=80&w=300' }
];

export const VendorProfileEditor: React.FC<VendorProfileEditorProps> = ({ onNavigate }) => {
  const { user, addToast } = useAuth();
  const { stores, updateStoreProfile, toggleStoreFeaturedProduct, getStoreProducts, getStoreBySlug } = useCatalog();

  // Find store by user or default to first store
  const store = stores.find(s => s.owner_id === user?.id || s.nome_loja === user?.nome_loja) || stores[0];

  const storeProducts = getStoreProducts(store.id);

  // Form states initialized from current store
  const [nomeLoja, setNomeLoja] = useState(store.nome_loja || '');
  const [categoriaPrincipal, setCategoriaPrincipal] = useState(store.categoria_principal || 'Electrónica');
  const [descricao, setDescricao] = useState(store.descricao || '');
  const [biografia, setBiografia] = useState(store.biografia || '');
  const [logoUrl, setLogoUrl] = useState(store.logo_url || '');
  const [bannerUrl, setBannerUrl] = useState(store.banner_url || '');
  const [provincia, setProvincia] = useState(store.provincia || 'Luanda');
  const [cidade, setCidade] = useState(store.cidade || 'Talatona');
  const [morada, setMorada] = useState(store.morada || '');
  const [telefone, setTelefone] = useState(store.telefone || '');
  const [whatsapp, setWhatsapp] = useState(store.whatsapp || '');
  const [email, setEmail] = useState(store.email || '');
  const [instagram, setInstagram] = useState(store.instagram || '');
  const [facebook, setFacebook] = useState(store.facebook || '');
  const [horario, setHorario] = useState(store.horario_funcionamento || 'Segunda a Sábado: 08h00 - 18h00');
  const [anoFundacao, setAnoFundacao] = useState(store.ano_fundacao || '2022');

  const [isSaving, setIsSaving] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    const updates: Partial<Store> = {
      nome_loja: nomeLoja,
      categoria_principal: categoriaPrincipal,
      descricao,
      biografia,
      logo_url: logoUrl,
      banner_url: bannerUrl,
      provincia,
      cidade,
      morada,
      telefone,
      whatsapp,
      email,
      instagram,
      facebook,
      horario_funcionamento: horario,
      ano_fundacao: anoFundacao,
      slug: store.slug || nomeLoja.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    };

    updateStoreProfile(store.id, updates);

    setTimeout(() => {
      setIsSaving(false);
      addToast('success', 'Perfil Público Atualizado!', 'As alterações do perfil da sua loja foram salvas e já estão visíveis para todos os clientes.');
    }, 400);
  };

  const handleToggleFeatured = (productId: string) => {
    toggleStoreFeaturedProduct(store.id, productId);
    addToast('info', 'Destaques Atualizados', 'Seleção de produtos em destaque atualizada.');
  };

  const currentFeaturedIds = store.featured_product_ids || [];

  return (
    <div className="space-y-8">
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900 text-white border border-slate-800 shadow-xl">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF6B00]/20 text-[#FF6B00] text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" /> Personalização da Loja
          </div>
          <h2 className="text-xl font-black">Personalizar Perfil Público da Loja</h2>
          <p className="text-xs text-slate-300">
            Defina a biografia, logótipo, banner de capa, contactos e selecione os produtos que deseja destacar.
          </p>
        </div>

        <button
          onClick={() => onNavigate(`/loja/${store.slug}`)}
          className="px-5 py-3 rounded-2xl font-bold text-xs bg-white/10 hover:bg-white/20 text-white backdrop-blur-md border border-white/20 transition-all flex items-center gap-2 shrink-0"
        >
          <ExternalLink className="w-4 h-4" />
          <span>Ver Meu Perfil Ao Vivo</span>
        </button>
      </div>

      <form onSubmit={handleSaveProfile} className="space-y-8">
        {/* Section 1: Identidade Visual e Banners */}
        <div className="p-6 rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 shadow-md space-y-6">
          <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-[#FF6B00]" />
            <span>1. Identidade Visual (Logótipo e Capa)</span>
          </h3>

          {/* Banner Selector */}
          <div className="space-y-3">
            <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-400">
              Banner de Capa da Loja (1200x400 px)
            </label>
            
            <div className="h-40 rounded-2xl overflow-hidden relative border border-slate-200 dark:border-slate-700 bg-slate-900">
              <img src={bannerUrl || PRESET_BANNERS[0].url} alt="Banner Preview" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-white text-xs font-bold">
                Pré-visualização do Banner
              </div>
            </div>

            {/* Presets Gallery */}
            <div className="space-y-2">
              <div className="text-[11px] text-slate-500 font-semibold">Selecione uma imagem de capa modelo:</div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {PRESET_BANNERS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setBannerUrl(preset.url)}
                    className={`p-1.5 rounded-xl border text-[11px] font-bold text-left overflow-hidden transition-all ${
                      bannerUrl === preset.url
                        ? 'border-[#FF6B00] ring-2 ring-[#FF6B00]/30 bg-orange-50 dark:bg-orange-950/30'
                        : 'border-slate-200 dark:border-slate-700 hover:border-slate-400'
                    }`}
                  >
                    <img src={preset.url} alt={preset.label} className="w-full h-12 rounded-lg object-cover mb-1" />
                    <span className="truncate block text-slate-700 dark:text-slate-300">{preset.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <input
                type="url"
                value={bannerUrl}
                onChange={(e) => setBannerUrl(e.target.value)}
                placeholder="Ou cole o URL de um banner personalizado (https://...)"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700"
              />
            </div>
          </div>

          {/* Logo Selector */}
          <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-400">
              Logótipo da Loja
            </label>

            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-[#FF6B00] shadow-md shrink-0">
                <img src={logoUrl || PRESET_LOGOS[0].url} alt="Logo Preview" className="w-full h-full object-cover" />
              </div>

              <div className="flex-1 space-y-2">
                <div className="text-[11px] text-slate-500 font-semibold">Modelos rápidos de logótipo:</div>
                <div className="flex flex-wrap gap-2">
                  {PRESET_LOGOS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setLogoUrl(preset.url)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${
                        logoUrl === preset.url
                          ? 'bg-[#FF6B00] text-white border-[#FF6B00]'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <input
                  type="url"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  placeholder="Ou insira o URL do seu logótipo"
                  className="w-full px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs border border-slate-200 dark:border-slate-700"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Biografia e Informação Institucional */}
        <div className="p-6 rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 shadow-md space-y-6">
          <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
            <StoreIcon className="w-5 h-5 text-[#FF6B00]" />
            <span>2. Nome, Categoria & Biografia Detalhada</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                Nome da Loja
              </label>
              <input
                type="text"
                required
                value={nomeLoja}
                onChange={(e) => setNomeLoja(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                Categoria Principal
              </label>
              <select
                value={categoriaPrincipal}
                onChange={(e) => setCategoriaPrincipal(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700"
              >
                <option value="Electrónica">Electrónica & Telemóveis</option>
                <option value="Moda">Moda & Calçado</option>
                <option value="Casa">Casa, Decoração & Móveis</option>
                <option value="Construção">Construção & Energia Solar</option>
                <option value="Automóveis">Automóveis & Peças</option>
                <option value="Supermercado">Supermercado & Alimentação</option>
                <option value="Saúde & Beleza">Saúde & Beleza</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
              Resumo Breve (Exibido nos cartões de produto)
            </label>
            <input
              type="text"
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Ex: Revendedor autorizado Apple e especialistas em tecnologia em Luanda."
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300">
                Biografia Completa & História da Loja
              </label>
              <span className="text-[10px] text-slate-400 font-bold">{biografia.length} caracteres</span>
            </div>
            <textarea
              rows={5}
              value={biografia}
              onChange={(e) => setBiografia(e.target.value)}
              placeholder="Descreva a história da sua loja, anos no mercado, produtos principais, garantias oferecidas e políticas de apoio ao cliente..."
              className="w-full p-4 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 leading-relaxed"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Dica: Uma biografia bem estruturada transmite confiança aos clientes e aumenta as suas vendas no ZUNGA em até 35%.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                Horário de Atendimento
              </label>
              <input
                type="text"
                value={horario}
                onChange={(e) => setHorario(e.target.value)}
                placeholder="Ex: Segunda a Sábado: 08h00 - 18h30"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                Ano de Fundação
              </label>
              <input
                type="text"
                value={anoFundacao}
                onChange={(e) => setAnoFundacao(e.target.value)}
                placeholder="Ex: 2020"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Contactos e Localização */}
        <div className="p-6 rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 shadow-md space-y-6">
          <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#FF6B00]" />
            <span>3. Localização & Canas de Contacto</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                Província
              </label>
              <select
                value={provincia}
                onChange={(e) => setProvincia(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700"
              >
                <option value="Luanda">Luanda</option>
                <option value="Benguela">Benguela</option>
                <option value="Huambo">Huambo</option>
                <option value="Huíla">Huíla</option>
                <option value="Cabinda">Cabinda</option>
                <option value="Cuanza Sul">Cuanza Sul</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                Município / Cidade
              </label>
              <input
                type="text"
                value={cidade}
                onChange={(e) => setCidade(e.target.value)}
                placeholder="Ex: Talatona, Viana, Belas"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
              Endereço Físico Completo
            </label>
            <input
              type="text"
              value={morada}
              onChange={(e) => setMorada(e.target.value)}
              placeholder="Ex: Via S10, Edifício Luanda Business Park, Piso 2, Talatona"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                Número de WhatsApp (Sem código)
              </label>
              <input
                type="text"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="Ex: 923456789"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                Telefone Chamadas Directas
              </label>
              <input
                type="text"
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                placeholder="Ex: +244 923 456 789"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                Email da Loja
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Ex: contacto@istoreluanda.co.ao"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                Nome no Instagram
              </label>
              <input
                type="text"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                placeholder="Ex: @istore.luanda"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Seleção de Produtos em Destaque */}
        <div className="p-6 rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 shadow-md space-y-6">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#FF6B00]" />
              <span>4. Produtos Destacados no Perfil Público</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Marque os produtos do seu catálogo que devem aparecer com topo de destaque na página pública da sua loja.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {storeProducts.map((p) => {
              const isFeatured = currentFeaturedIds.includes(p.id);
              return (
                <div
                  key={p.id}
                  onClick={() => handleToggleFeatured(p.id)}
                  className={`p-3.5 rounded-2xl border cursor-pointer flex items-center justify-between transition-all ${
                    isFeatured
                      ? 'bg-orange-50/70 dark:bg-orange-950/40 border-[#FF6B00] shadow-md'
                      : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <img src={p.imagem_principal} alt={p.nome} className="w-12 h-12 rounded-xl object-cover" />
                    <div>
                      <div className="font-bold text-xs text-slate-900 dark:text-white truncate max-w-[180px]">
                        {p.nome}
                      </div>
                      <div className="text-xs font-black text-[#FF6B00]">
                        {p.preco.toLocaleString('pt-AO')} Kz
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    className={`px-3 py-1.5 rounded-xl text-[10px] font-bold flex items-center gap-1 ${
                      isFeatured
                        ? 'bg-[#FF6B00] text-white'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <Sparkles className="w-3 h-3" />
                    {isFeatured ? 'Em Destaque' : 'Destacar'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Submit Save Button Bar */}
        <div className="sticky bottom-6 p-4 rounded-2xl bg-slate-900/90 backdrop-blur-md text-white border border-slate-800 shadow-2xl flex items-center justify-between gap-4">
          <div className="text-xs text-slate-300 hidden sm:block">
            Sempre que gravar, as atualizações serão publicadas instantaneamente.
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="w-full sm:w-auto px-8 py-3.5 rounded-2xl font-bold text-xs bg-[#FF6B00] hover:bg-[#e05e00] text-white shadow-xl shadow-[#FF6B00]/30 transition-all flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'A guardar...' : 'Guardar Alterações do Perfil'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
