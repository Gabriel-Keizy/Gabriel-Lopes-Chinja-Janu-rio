import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { CatalogProvider } from './context/CatalogContext';
import { CartProvider } from './context/CartContext';
import { OrderProvider } from './context/OrderContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { ToastContainer } from './components/common/Toast';
import { EmailVerificationBanner } from './components/auth/EmailVerificationBanner';
import { ProtectedRoute } from './components/auth/ProtectedRoute';

// Pages
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { ProfilePage } from './pages/ProfilePage';
import { AccountManagementPage } from './pages/AccountManagementPage';
import { DashboardClientePage } from './pages/DashboardClientePage';
import { DashboardVendedorPage } from './pages/DashboardVendedorPage';
import { AdminPage } from './pages/AdminPage';
import { TermsPageModal } from './pages/TermsPageModal';
import { SearchResultsPage } from './pages/SearchResultsPage';
import { CategoryPage } from './pages/CategoryPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { VendorPublicProfilePage } from './pages/VendorPublicProfilePage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';

import { ShoppingBag, ArrowRight, ShieldCheck, Store, Users, Search, Sparkles } from 'lucide-react';

const AppContent: React.FC = () => {
  const { user } = useAuth();
  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname || '/');
  const [termsModalOpen, setTermsModalOpen] = useState(false);

  const navigateTo = (path: string) => {
    setCurrentPath(path);
    window.history.pushState({}, '', path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Landing view when at root '/'
  const renderHomeLanding = () => {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 space-y-16">
        {/* Main Hero */}
        <div className="text-center space-y-6 max-w-3xl mx-auto py-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FF6B00]/10 text-[#FF6B00] text-xs font-bold uppercase tracking-wider">
            <ShoppingBag className="w-4 h-4" /> Marketplace Angola & África
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            Pesquisa Inteligente & Categorias <br className="hidden sm:block" />
            <span className="text-[#FF6B00]">ZUNGA</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            "Comprar. Vender. Crescer." — Explore o catálogo completo com pesquisa instantânea, sugestões inteligentes, histórico de buscas e categorização ilimitada.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              onClick={() => navigateTo('/pesquisa')}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl font-bold text-sm bg-[#FF6B00] hover:bg-[#e05e00] text-white shadow-xl shadow-[#FF6B00]/25 transition-all flex items-center justify-center gap-2"
            >
              <Search className="w-5 h-5" />
              <span>Explorar Pesquisa & Filtros</span>
            </button>

            {!user ? (
              <button
                onClick={() => navigateTo('/login')}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl font-bold text-sm bg-slate-900 dark:bg-slate-800 text-white hover:bg-slate-800 transition-all"
              >
                Iniciar Sessão / Registar
              </button>
            ) : (
              <button
                onClick={() => {
                  const path = user.tipo === 'cliente' ? '/dashboard-cliente' : user.tipo === 'vendedor' ? '/dashboard-vendedor' : '/admin';
                  navigateTo(path);
                }}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl font-bold text-sm bg-slate-900 dark:bg-slate-800 text-white hover:bg-slate-800 transition-all"
              >
                Aceder ao Meu Painel ({user.tipo.toUpperCase()})
              </button>
            )}
          </div>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div 
            onClick={() => navigateTo('/pesquisa')}
            className="bg-white dark:bg-[#1E293B] p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-lg space-y-4 hover:border-[#FF6B00] cursor-pointer transition-all"
          >
            <div className="w-12 h-12 rounded-2xl bg-orange-100 dark:bg-orange-950 text-[#FF6B00] flex items-center justify-center font-bold">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Pesquisa Inteligente</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Auto-complete instantâneo, correção de typos, sugestões de marcas e filtro por Província e Município em Angola.
            </p>
          </div>

          <div 
            onClick={() => navigateTo('/categoria/electronica')}
            className="bg-white dark:bg-[#1E293B] p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-lg space-y-4 hover:border-[#FF6B00] cursor-pointer transition-all"
          >
            <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-950 text-blue-600 flex items-center justify-center font-bold">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Mega Menu Hierárquico</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Navegação intuitiva com categorias e subcategorias ilimitadas, contagem de produtos e pré-visualização rápida.
            </p>
          </div>

          <div 
            onClick={() => navigateTo('/admin')}
            className="bg-white dark:bg-[#1E293B] p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-lg space-y-4 hover:border-[#FF6B00] cursor-pointer transition-all"
          >
            <div className="w-12 h-12 rounded-2xl bg-purple-100 dark:bg-purple-950 text-purple-600 flex items-center justify-center font-bold">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Análise de Tendências Admin</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Supervisão de buscas com zero resultados, termos mais procurados e relatórios estatísticos de conversão.
            </p>
          </div>
        </div>
      </div>
    );
  };

  // Router Switcher with dynamic subpaths
  const renderRoute = () => {
    // 1. Category route matches /categoria/:slug or /categoria/:slug/:subSlug
    if (currentPath.startsWith('/categoria/')) {
      const parts = currentPath.replace('/categoria/', '').split('/');
      const categorySlug = parts[0] || '';
      const subcategorySlug = parts[1];
      return <CategoryPage onNavigate={navigateTo} categorySlug={categorySlug} subcategorySlug={subcategorySlug} />;
    }

    // 2. Product route matches /produto/:slug
    if (currentPath.startsWith('/produto/')) {
      const productSlug = currentPath.replace('/produto/', '');
      return <ProductDetailPage onNavigate={navigateTo} productSlug={productSlug} />;
    }

    // 3. Store / Vendor Public Profile route matches /loja/:slug or /vendedor/:slug
    if (currentPath.startsWith('/loja/') || currentPath.startsWith('/vendedor/')) {
      const storeSlug = currentPath.replace('/loja/', '').replace('/vendedor/', '');
      return <VendorPublicProfilePage onNavigate={navigateTo} storeSlug={storeSlug} />;
    }

    switch (currentPath) {
      case '/':
        return renderHomeLanding();

      case '/pesquisa':
      case '/search':
        return <SearchResultsPage onNavigate={navigateTo} />;

      case '/carrinho':
      case '/cart':
        return <CartPage onNavigate={navigateTo} />;

      case '/checkout':
        return <CheckoutPage onNavigate={navigateTo} />;

      case '/login':
        return <LoginPage onNavigate={navigateTo} />;

      case '/registar':
      case '/register':
        return <RegisterPage onNavigate={navigateTo} onOpenTerms={() => setTermsModalOpen(true)} />;

      case '/recuperar-senha':
        return <ForgotPasswordPage onNavigate={navigateTo} />;

      case '/redefinir-senha':
        return <ResetPasswordPage onNavigate={navigateTo} />;

      case '/perfil':
        return (
          <ProtectedRoute onNavigate={navigateTo}>
            <ProfilePage onNavigate={navigateTo} />
          </ProtectedRoute>
        );

      case '/gestao-conta':
        return (
          <ProtectedRoute onNavigate={navigateTo}>
            <AccountManagementPage />
          </ProtectedRoute>
        );

      case '/dashboard-cliente':
        return (
          <ProtectedRoute allowedRoles={['cliente', 'admin']} onNavigate={navigateTo}>
            <DashboardClientePage onNavigate={navigateTo} />
          </ProtectedRoute>
        );

      case '/dashboard-vendedor':
        return (
          <ProtectedRoute allowedRoles={['vendedor', 'admin']} onNavigate={navigateTo}>
            <DashboardVendedorPage onNavigate={navigateTo} />
          </ProtectedRoute>
        );

      case '/admin':
        return (
          <ProtectedRoute allowedRoles={['admin']} onNavigate={navigateTo}>
            <AdminPage onNavigate={navigateTo} />
          </ProtectedRoute>
        );

      default:
        return renderHomeLanding();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#121824] text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      <Navbar currentPath={currentPath} onNavigate={navigateTo} />
      <EmailVerificationBanner />
      
      <main className="flex-1">
        {renderRoute()}
      </main>

      <Footer onNavigate={navigateTo} onOpenTerms={() => setTermsModalOpen(true)} />
      
      <ToastContainer />
      <TermsPageModal isOpen={termsModalOpen} onClose={() => setTermsModalOpen(false)} />
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CatalogProvider>
          <CartProvider>
            <OrderProvider>
              <AppContent />
            </OrderProvider>
          </CartProvider>
        </CatalogProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
