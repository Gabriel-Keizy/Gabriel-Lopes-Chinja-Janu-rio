import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { RegisterFormData, UserRole } from '../types/auth';
import { ShoppingBag, User, Mail, Phone, Lock, Eye, EyeOff, UserCheck, Store, ArrowRight, ShieldCheck } from 'lucide-react';
import { PasswordStrengthMeter } from '../components/common/PasswordStrengthMeter';
import { motion } from 'motion/react';

interface Props {
  onNavigate: (path: string) => void;
  onOpenTerms: () => void;
}

export const RegisterPage: React.FC<Props> = ({ onNavigate, onOpenTerms }) => {
  const { register } = useAuth();

  const [formData, setFormData] = useState<RegisterFormData>({
    nome: '',
    email: '',
    telefone: '',
    password: '',
    confirmPassword: '',
    tipo: 'cliente',
    acceptTerms: false
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Front-end Validations
    if (!formData.nome.trim()) {
      setErrorMessage('O Nome Completo é obrigatório.');
      return;
    }
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setErrorMessage('Por favor, introduza um e-mail válido.');
      return;
    }
    if (!formData.telefone.trim()) {
      setErrorMessage('O Número de Telefone é obrigatório.');
      return;
    }
    if (!formData.password) {
      setErrorMessage('A Palavra-passe é obrigatória.');
      return;
    }
    if (formData.password.length < 8) {
      setErrorMessage('A Palavra-passe deve ter no mínimo 8 caracteres.');
      return;
    }
    if (!formData.confirmPassword) {
      setErrorMessage('A Confirmação da Palavra-passe é obrigatória.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setErrorMessage('As palavras-passe não coincidem.');
      return;
    }
    if (!formData.acceptTerms) {
      setErrorMessage('É obrigatório aceitar os Termos e Condições para criar conta.');
      return;
    }

    setSubmitting(true);
    const result = await register(formData);
    setSubmitting(false);

    if (result.success && result.redirectPath) {
      onNavigate(result.redirectPath);
    } else if (result.error) {
      setErrorMessage(result.error);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="max-w-xl w-full space-y-8 bg-white dark:bg-[#1E293B] p-8 sm:p-10 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl"
      >
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 rounded-2xl bg-[#FF6B00]/10 text-[#FF6B00] mb-1">
            <ShoppingBag className="w-8 h-8 stroke-[2.5]" />
          </div>
          <h2 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            Criar Conta ZUNGA
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Junte-se à maior rede de comércio de Angola • <span className="text-[#FF6B00]">Comprar. Vender. Crescer.</span>
          </p>
        </div>

        {/* Error Alert Box */}
        {errorMessage && (
          <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 text-xs font-semibold animate-shake">
            {errorMessage}
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Account Type Selector (Cliente vs Vendedor) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
              Tipo de Conta
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, tipo: 'cliente' })}
                className={`p-4 rounded-2xl border-2 text-left flex items-start gap-3 transition-all ${
                  formData.tipo === 'cliente'
                    ? 'border-[#FF6B00] bg-[#FF6B00]/5 text-slate-900 dark:text-white shadow-sm'
                    : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:border-slate-300'
                }`}
              >
                <div className={`p-2 rounded-xl shrink-0 ${formData.tipo === 'cliente' ? 'bg-[#FF6B00] text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-sm">Cliente</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">
                    Comprar produtos e gerir favoritos e pedidos.
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setFormData({ ...formData, tipo: 'vendedor' })}
                className={`p-4 rounded-2xl border-2 text-left flex items-start gap-3 transition-all ${
                  formData.tipo === 'vendedor'
                    ? 'border-[#FF6B00] bg-[#FF6B00]/5 text-slate-900 dark:text-white shadow-sm'
                    : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:border-slate-300'
                }`}
              >
                <div className={`p-2 rounded-xl shrink-0 ${formData.tipo === 'vendedor' ? 'bg-[#FF6B00] text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
                  <Store className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-sm">Vendedor</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">
                    Criar loja virtual, publicar e gerir vendas.
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Nome Completo */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
              Nome Completo *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <User className="w-4 h-4" />
              </div>
              <input
                type="text"
                required
                value={formData.nome}
                onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                placeholder="Ex: Manuel Afonso Silva"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FF6B00] transition-all"
              />
            </div>
          </div>

          {/* Email and Phone in 2 cols on desktop */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Email */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                Endereço de E-mail *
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
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FF6B00] transition-all"
                />
              </div>
            </div>

            {/* Número de Telefone */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                Número de Telefone *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Phone className="w-4 h-4" />
                </div>
                <input
                  type="tel"
                  required
                  value={formData.telefone}
                  onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                  placeholder="+244 923 000 000"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FF6B00] transition-all"
                />
              </div>
            </div>
          </div>

          {/* Passwords in 2 cols */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Palavra-passe */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                Palavra-passe *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Mínimo 8 caracteres"
                  className="w-full pl-10 pr-10 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FF6B00] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Confirmar Palavra-passe */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                Confirmar Palavra-passe *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  placeholder="Repita a palavra-passe"
                  className="w-full pl-10 pr-10 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FF6B00] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Password Strength Component */}
          <PasswordStrengthMeter password={formData.password} />

          {/* Checkbox Terms and Conditions */}
          <div className="pt-2">
            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                required
                checked={formData.acceptTerms}
                onChange={(e) => setFormData({ ...formData, acceptTerms: e.target.checked })}
                className="mt-1 w-4 h-4 rounded border-slate-300 text-[#FF6B00] focus:ring-[#FF6B00]"
              />
              <span className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Li e aceito os{' '}
                <button
                  type="button"
                  onClick={onOpenTerms}
                  className="font-bold text-[#FF6B00] underline hover:text-[#e05e00]"
                >
                  Termos e Condições de Utilização
                </button>{' '}
                e a Política de Privacidade do Marketplace ZUNGA.
              </span>
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-4 rounded-xl font-bold text-sm bg-[#FF6B00] hover:bg-[#e05e00] text-white shadow-lg shadow-[#FF6B00]/25 hover:shadow-none transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {submitting ? (
              <span>A criar conta...</span>
            ) : (
              <>
                <span>Criar Conta</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Redirect */}
        <div className="text-center pt-2 border-t border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Já possui uma conta ZUNGA?{' '}
            <button
              onClick={() => onNavigate('/login')}
              className="font-bold text-[#FF6B00] hover:underline"
            >
              Iniciar Sessão
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
};
