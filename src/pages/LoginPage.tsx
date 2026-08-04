import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { LoginFormData } from '../types/auth';
import { ShoppingBag, Mail, Lock, ArrowRight, Eye, EyeOff, ShieldCheck, KeyRound, AlertTriangle } from 'lucide-react';
import { motion } from 'motion/react';

interface Props {
  onNavigate: (path: string) => void;
}

export const LoginPage: React.FC<Props> = ({ onNavigate }) => {
  const { login, rateLimited, lockoutSeconds, quickDemoLogin } = useAuth();

  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
    rememberMe: true
  });

  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!formData.email.trim()) {
      setErrorMessage('Por favor, introduza o seu endereço de e-mail.');
      return;
    }

    if (!formData.password) {
      setErrorMessage('Por favor, introduza a sua palavra-passe.');
      return;
    }

    setSubmitting(true);
    const result = await login(formData);
    setSubmitting(false);

    if (result.success && result.redirectPath) {
      onNavigate(result.redirectPath);
    } else if (result.error) {
      setErrorMessage(result.error);
    }
  };

  const handleDemoClick = async (role: 'cliente' | 'vendedor' | 'admin') => {
    const target = await quickDemoLogin(role);
    onNavigate(target);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="max-w-md w-full space-y-8 bg-white dark:bg-[#1E293B] p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl"
      >
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 rounded-2xl bg-[#FF6B00]/10 text-[#FF6B00] mb-1">
            <ShoppingBag className="w-8 h-8 stroke-[2.5]" />
          </div>
          <h2 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            Iniciar Sessão
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Bem-vindo de volta à ZUNGA • <span className="text-[#FF6B00]">Comprar. Vender. Crescer.</span>
          </p>
        </div>

        {/* Rate Limiting Alert */}
        {rateLimited && (
          <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 flex items-start gap-3 text-xs">
            <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block">Bloqueio Temporário por Segurança</span>
              Muitas tentativas de login com erro. Aguarde <strong>{lockoutSeconds} segundos</strong> antes de tentar novamente.
            </div>
          </div>
        )}

        {/* Error Message */}
        {errorMessage && !rateLimited && (
          <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 text-xs font-medium animate-shake">
            {errorMessage}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email Input */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
              Endereço de E-mail
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="exemplo@zunga.co.ao"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FF6B00] focus:border-transparent transition-all"
              />
            </div>
          </div>

          {/* Password Input */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Palavra-passe
              </label>
              <button
                type="button"
                onClick={() => onNavigate('/recuperar-senha')}
                className="text-xs font-bold text-[#FF6B00] hover:underline"
              >
                Esqueceu-se da senha?
              </button>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="••••••••"
                className="w-full pl-10 pr-12 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FF6B00] focus:border-transparent transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Checkbox Remember Me */}
          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center gap-2 cursor-pointer select-none text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                checked={formData.rememberMe}
                onChange={(e) => setFormData({ ...formData, rememberMe: e.target.checked })}
                className="w-4 h-4 rounded border-slate-300 text-[#FF6B00] focus:ring-[#FF6B00]"
              />
              <span className="font-medium">Lembrar-me neste dispositivo</span>
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting || rateLimited}
            className="w-full py-3.5 px-4 rounded-xl font-bold text-sm bg-[#FF6B00] hover:bg-[#e05e00] text-white shadow-lg shadow-[#FF6B00]/25 hover:shadow-none transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {submitting ? (
              <span>A autenticar...</span>
            ) : (
              <>
                <span>Iniciar Sessão</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Quick Demo Login Section */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 text-center space-y-3">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5 text-[#FF6B00]" />
            Entrar instantaneamente com conta de demonstração:
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleDemoClick('cliente')}
              className="py-2 px-2 rounded-xl text-xs font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 transition-colors"
            >
              Cliente
            </button>
            <button
              type="button"
              onClick={() => handleDemoClick('vendedor')}
              className="py-2 px-2 rounded-xl text-xs font-semibold bg-orange-50 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800 hover:bg-orange-100 transition-colors"
            >
              Vendedor
            </button>
            <button
              type="button"
              onClick={() => handleDemoClick('admin')}
              className="py-2 px-2 rounded-xl text-xs font-semibold bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 hover:bg-purple-100 transition-colors"
            >
              Admin
            </button>
          </div>
        </div>

        {/* Footer Redirect link */}
        <div className="text-center pt-2">
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Ainda não possui uma conta ZUNGA?{' '}
            <button
              onClick={() => onNavigate('/registar')}
              className="font-bold text-[#FF6B00] hover:underline"
            >
              Criar conta
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
};
