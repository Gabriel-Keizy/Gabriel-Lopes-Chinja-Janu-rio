import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types/auth';
import { ShieldAlert, Loader2 } from 'lucide-react';

interface Props {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
  onNavigate?: (path: string) => void;
}

export const ProtectedRoute: React.FC<Props> = ({ children, allowedRoles, onNavigate }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6">
        <Loader2 className="w-10 h-10 text-[#FF6B00] animate-spin mb-4" />
        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">A verificar credenciais de acesso ZUNGA...</p>
      </div>
    );
  }

  // 1. Unauthenticated -> Redirect to Login
  if (!user) {
    if (onNavigate) {
      setTimeout(() => onNavigate('/login'), 0);
    }
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <ShieldAlert className="w-12 h-12 text-[#FF6B00] mb-3" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Acesso Restrito</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mt-1 mb-6">
          Esta funcionalidade exige autenticação na plataforma ZUNGA. A redirecionar para a página de login...
        </p>
        <button
          onClick={() => onNavigate && onNavigate('/login')}
          className="px-5 py-2.5 rounded-xl font-semibold bg-[#FF6B00] text-white hover:bg-[#e05e00] transition-colors"
        >
          Ir para Login
        </button>
      </div>
    );
  }

  // 2. Account Blocked
  if (user.estado === 'bloqueado') {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="p-4 bg-red-100 dark:bg-red-900/30 rounded-full mb-4">
          <ShieldAlert className="w-12 h-12 text-red-600 dark:text-red-400" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Conta Suspensa</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mt-2 mb-6">
          A sua conta <span className="font-semibold">{user.email}</span> foi bloqueada pela administração ZUNGA. Entre em contacto com a nossa equipa de suporte para esclarecimentos.
        </p>
      </div>
    );
  }

  // 3. Role Restriction Check
  if (allowedRoles && !allowedRoles.includes(user.tipo)) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <ShieldAlert className="w-12 h-12 text-amber-500 mb-3" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Permissão Insuficiente</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mt-1 mb-6">
          O seu perfil atual (<strong className="capitalize">{user.tipo}</strong>) não possui permissão para aceder a esta área.
        </p>
        <button
          onClick={() => {
            const path = user.tipo === 'cliente' ? '/dashboard-cliente' : user.tipo === 'vendedor' ? '/dashboard-vendedor' : '/admin';
            onNavigate && onNavigate(path);
          }}
          className="px-5 py-2.5 rounded-xl font-semibold bg-slate-900 dark:bg-slate-700 text-white hover:bg-slate-800 transition-colors"
        >
          Ir para o Meu Dashboard
        </button>
      </div>
    );
  }

  return <>{children}</>;
};
