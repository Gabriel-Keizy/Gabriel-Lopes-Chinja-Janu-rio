import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useCart } from '../../context/CartContext';
import { useOrders } from '../../context/OrderContext';
import { SmartSearchBar } from '../search/SmartSearchBar';
import { MegaMenu } from '../navigation/MegaMenu';
import { MiniCartDrawer } from '../cart/MiniCartDrawer';
import { OrderNotificationDrawer } from '../orders/OrderNotificationDrawer';
import { 
  ShoppingBag, 
  User, 
  LogOut, 
  Sun, 
  Moon, 
  Menu, 
  X, 
  Shield, 
  Settings, 
  Database,
  Store,
  LayoutDashboard,
  KeyRound,
  UserPlus,
  LogIn,
  Search,
  Grid,
  Bell
} from 'lucide-react';
import { SupabaseSchemaModal } from '../sql/SupabaseSchemaModal';

interface Props {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export const Navbar: React.FC<Props> = ({ currentPath, onNavigate }) => {
  const { user, logout, quickDemoLogin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { totalItemsCount, openMiniCart } = useCart();
  const { notifications } = useOrders();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileMegaMenuOpen, setMobileMegaMenuOpen] = useState(false);
  const [schemaModalOpen, setSchemaModalOpen] = useState(false);
  const [demoDropdownOpen, setDemoDropdownOpen] = useState(false);
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.lida).length;

  const handleNav = (path: string) => {
    onNavigate(path);
    setMobileMenuOpen(false);
  };

  const handleDemoSelect = async (role: 'cliente' | 'vendedor' | 'admin') => {
    const target = await quickDemoLogin(role);
    setDemoDropdownOpen(false);
    onNavigate(target);
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'cliente':
        return <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">Cliente</span>;
      case 'vendedor':
        return <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300">Vendedor</span>;
      case 'admin':
        return <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300">Admin</span>;
      default:
        return null;
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#1E293B]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
        
        {/* Top Navbar Header Row */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 h-16 sm:h-20">
            
            {/* 1. Logo ZUNGA */}
            <div 
              onClick={() => handleNav('/')} 
              className="flex items-center gap-3 cursor-pointer group select-none flex-shrink-0"
            >
              <div className="w-10 h-10 rounded-2xl bg-[#FF6B00] flex items-center justify-center text-white shadow-lg shadow-[#FF6B00]/30 group-hover:scale-105 transition-transform">
                <ShoppingBag className="w-6 h-6 stroke-[2.5]" />
              </div>
              <div className="hidden sm:block">
                <span className="text-2xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-1">
                  ZUNGA<span className="text-[#FF6B00]">.</span>
                </span>
                <span className="block text-[10px] font-semibold tracking-wider text-slate-500 dark:text-slate-400 uppercase -mt-1">
                  Comprar. Vender. Crescer.
                </span>
              </div>
            </div>

            {/* 2. Mega Menu Trigger (Desktop) */}
            <div className="hidden lg:block flex-shrink-0">
              <MegaMenu onNavigate={onNavigate} />
            </div>

            {/* 3. Center Search Bar (Desktop + Tablet) */}
            <div className="hidden sm:block flex-1 max-w-xl mx-2">
              <SmartSearchBar onNavigate={onNavigate} />
            </div>

            {/* 4. Right Action Controls */}
            <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
              {/* Quick Demo Switcher Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setDemoDropdownOpen(!demoDropdownOpen)}
                  className="px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:border-[#FF6B00] transition-colors flex items-center gap-1.5"
                  title="Testar com perfil Cliente, Vendedor ou Admin"
                >
                  <KeyRound className="w-3.5 h-3.5 text-[#FF6B00]" />
                  <span className="hidden xl:inline">Perfis Demo</span>
                </button>

                {demoDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-2 z-50 animate-in fade-in slide-in-from-top-2">
                    <div className="px-3 py-2 text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                      Alternar Perfil Demo
                    </div>
                    <button
                      onClick={() => handleDemoSelect('cliente')}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-700/60 flex items-center justify-between text-slate-700 dark:text-slate-200"
                    >
                      <span>Entrar como Cliente</span>
                      <span className="text-[10px] bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full font-bold">Cliente</span>
                    </button>
                    <button
                      onClick={() => handleDemoSelect('vendedor')}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-700/60 flex items-center justify-between text-slate-700 dark:text-slate-200"
                    >
                      <span>Entrar como Vendedor</span>
                      <span className="text-[10px] bg-orange-100 dark:bg-orange-950 text-orange-700 dark:text-orange-300 px-2 py-0.5 rounded-full font-bold">Vendedor</span>
                    </button>
                    <button
                      onClick={() => handleDemoSelect('admin')}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-700/60 flex items-center justify-between text-slate-700 dark:text-slate-200"
                    >
                      <span>Entrar como Admin</span>
                      <span className="text-[10px] bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded-full font-bold">Admin</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Supabase SQL Button */}
              <button
                onClick={() => setSchemaModalOpen(true)}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-[#FF6B00] dark:hover:text-[#FF6B00] transition-colors"
                title="Ver Esquema SQL Supabase & RLS"
              >
                <Database className="w-4 h-4" />
              </button>

              {/* Order Notifications Button */}
              <button
                onClick={() => setNotifDrawerOpen(true)}
                className="relative p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-[#FF6B00] transition-colors"
                title="Notificações de Encomendas ZUNGA"
              >
                <Bell className="w-4 h-4 text-slate-700 dark:text-slate-200" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#FF6B00] text-white text-[9px] font-black flex items-center justify-center animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Theme Toggle Button */}
              <button
                onClick={toggleTheme}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-[#FF6B00] transition-colors"
                aria-label="Alternar modo claro/escuro"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
              </button>

              {/* Shopping Cart Button */}
              <button
                onClick={openMiniCart}
                className="relative p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-[#FF6B00] dark:hover:text-[#FF6B00] hover:border-[#FF6B00] transition-all flex items-center gap-1.5"
                title="Ver Carrinho de Compras"
              >
                <ShoppingBag className="w-4 h-4 text-[#FF6B00]" />
                <span className="hidden md:inline text-xs font-bold">Carrinho</span>
                {totalItemsCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#FF6B00] text-white text-[10px] font-black flex items-center justify-center shadow-md animate-in zoom-in-50">
                    {totalItemsCount}
                  </span>
                )}
              </button>

              {/* User Profile Dropdown or Navigation */}
              {user ? (
                <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-700">
                  <button
                    onClick={() => {
                      const path = user.tipo === 'cliente' ? '/dashboard-cliente' : user.tipo === 'vendedor' ? '/dashboard-vendedor' : '/admin';
                      handleNav(path);
                    }}
                    className="flex items-center gap-2 hover:opacity-80 transition-opacity"
                  >
                    <img
                      src={user.foto}
                      alt={user.nome}
                      className="w-9 h-9 rounded-xl object-cover ring-2 ring-[#FF6B00]/30"
                    />
                    <div className="hidden lg:block text-left">
                      <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight truncate max-w-[100px]">
                        {user.nome}
                      </div>
                      {getRoleBadge(user.tipo)}
                    </div>
                  </button>

                  <button
                    onClick={() => logout()}
                    className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors hidden sm:block"
                    title="Terminar Sessão"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="hidden lg:flex items-center gap-1 bg-slate-100 dark:bg-slate-800/60 p-1 rounded-2xl border border-slate-200/60 dark:border-slate-700/50">
                  <button
                    onClick={() => handleNav('/login')}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-[#FF6B00]"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Login</span>
                  </button>
                  <button
                    onClick={() => handleNav('/registar')}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#FF6B00] text-white shadow-sm"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Registar</span>
                  </button>
                </div>
              )}

              {/* Mobile Hamburger Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Search Bar Row */}
          <div className="sm:hidden pb-3">
            <SmartSearchBar onNavigate={onNavigate} compact />
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1E293B] px-4 pt-3 pb-6 space-y-3 animate-in slide-in-from-top-2">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setMobileMegaMenuOpen(true);
              }}
              className="w-full flex items-center justify-between p-3 rounded-2xl bg-[#FF6B00] text-white font-bold text-xs shadow-md"
            >
              <div className="flex items-center gap-2">
                <Grid className="w-4 h-4" />
                <span>Explorar Categorias ZUNGA</span>
              </div>
              <Menu className="w-4 h-4" />
            </button>

            {user && (
              <div className="flex items-center gap-3 p-3 bg-slate-100 dark:bg-slate-800/80 rounded-2xl">
                <img src={user.foto} alt={user.nome} className="w-11 h-11 rounded-xl object-cover" />
                <div>
                  <div className="font-bold text-sm text-slate-900 dark:text-white">{user.nome}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[180px]">{user.email}</div>
                  <div className="mt-1">{getRoleBadge(user.tipo)}</div>
                </div>
              </div>
            )}

            <div className="space-y-1">
              <button
                onClick={() => handleNav('/pesquisa')}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs"
              >
                <Search className="w-4 h-4 text-[#FF6B00]" />
                Ver Todos os Produtos
              </button>

              {!user ? (
                <>
                  <button
                    onClick={() => handleNav('/login')}
                    className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs"
                  >
                    <LogIn className="w-4 h-4 text-[#FF6B00]" />
                    Login
                  </button>
                  <button
                    onClick={() => handleNav('/registar')}
                    className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-semibold bg-[#FF6B00] text-white text-xs"
                  >
                    <UserPlus className="w-4 h-4" />
                    Criar Nova Conta
                  </button>
                </>
              ) : (
                <>
                  {user.tipo === 'cliente' && (
                    <button
                      onClick={() => handleNav('/dashboard-cliente')}
                      className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 text-xs"
                    >
                      <LayoutDashboard className="w-4 h-4 text-[#FF6B00]" />
                      Área do Cliente
                    </button>
                  )}
                  {user.tipo === 'vendedor' && (
                    <button
                      onClick={() => handleNav('/dashboard-vendedor')}
                      className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 text-xs"
                    >
                      <Store className="w-4 h-4 text-[#FF6B00]" />
                      Painel do Vendedor
                    </button>
                  )}
                  {user.tipo === 'admin' && (
                    <button
                      onClick={() => handleNav('/admin')}
                      className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-semibold text-purple-600 dark:text-purple-400 text-xs"
                    >
                      <Shield className="w-4 h-4" />
                      Painel do Administrador
                    </button>
                  )}

                  <button
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-semibold text-red-600 dark:text-red-400 text-xs"
                  >
                    <LogOut className="w-4 h-4" />
                    Sair da Conta
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Mobile Mega Menu Drawer */}
      <MegaMenu
        onNavigate={onNavigate}
        isOpen={mobileMegaMenuOpen}
        onClose={() => setMobileMegaMenuOpen(false)}
        isMobileDrawer
      />

      {/* Supabase Schema Modal */}
      <SupabaseSchemaModal
        isOpen={schemaModalOpen}
        onClose={() => setSchemaModalOpen(false)}
      />

      {/* Mini Cart Slide-over Drawer */}
      <MiniCartDrawer onNavigate={onNavigate} />

      {/* Order Notifications Drawer */}
      <OrderNotificationDrawer
        isOpen={notifDrawerOpen}
        onClose={() => setNotifDrawerOpen(false)}
        onOpenOrder={(orderId) => {
          setNotifDrawerOpen(false);
          const target = user?.tipo === 'vendedor' ? '/dashboard-vendedor' : user?.tipo === 'admin' ? '/admin' : '/dashboard-cliente';
          onNavigate(target);
        }}
      />
    </>
  );
};
