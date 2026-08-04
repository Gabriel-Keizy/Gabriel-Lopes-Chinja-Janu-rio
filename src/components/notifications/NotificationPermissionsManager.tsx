import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  Bell, 
  Mail, 
  Smartphone, 
  PackageCheck, 
  Tag, 
  Store, 
  ShieldAlert, 
  CheckCircle2, 
  Save, 
  Volume2, 
  VolumeX, 
  Info,
  Sparkles,
  AlertCircle
} from 'lucide-react';

export interface NotificationPreferences {
  pushEnabled: boolean;
  emailEnabled: boolean;
  orderStatusPush: boolean;
  orderStatusEmail: boolean;
  newOffersPush: boolean;
  newOffersEmail: boolean;
  storeUpdatesPush: boolean;
  storeUpdatesEmail: boolean;
  securityAlertsPush: boolean;
  securityAlertsEmail: boolean;
}

const DEFAULT_PREFERENCES: NotificationPreferences = {
  pushEnabled: true,
  emailEnabled: true,
  orderStatusPush: true,
  orderStatusEmail: true,
  newOffersPush: true,
  newOffersEmail: false,
  storeUpdatesPush: false,
  storeUpdatesEmail: true,
  securityAlertsPush: true,
  securityAlertsEmail: true,
};

export const NotificationPermissionsManager: React.FC = () => {
  const { user, addToast } = useAuth();
  
  // Storage key specific to user ID
  const storageKey = user ? `zunga_notif_prefs_${user.id}` : 'zunga_notif_prefs_default';

  const [prefs, setPrefs] = useState<NotificationPreferences>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load notification preferences', e);
    }
    return DEFAULT_PREFERENCES;
  });

  const [browserPermission, setBrowserPermission] = useState<NotificationPermission>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'default';
  });

  const [saving, setSaving] = useState(false);

  // Request native browser Push permission
  const handleRequestPushPermission = async () => {
    if (!('Notification' in window)) {
      addToast('error', 'Navegador Incompatível', 'O seu navegador não suporta notificações Push nativas.');
      return;
    }

    try {
      const perm = await Notification.requestPermission();
      setBrowserPermission(perm);
      if (perm === 'granted') {
        setPrefs(prev => ({ ...prev, pushEnabled: true }));
        addToast('success', 'Permissão Concedida!', 'As notificações Push no navegador foram ativadas com sucesso.');
      } else if (perm === 'denied') {
        setPrefs(prev => ({ ...prev, pushEnabled: false }));
        addToast('error', 'Permissão Recusada', 'As notificações Push foram bloqueadas nas definições do seu navegador.');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggle = (key: keyof NotificationPreferences) => {
    setPrefs(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(prefs));
        addToast('success', 'Preferências Guardadas!', 'As suas permissões e alertas de notificação foram atualizados com sucesso.');
      } catch (err) {
        addToast('error', 'Erro ao Guardar', 'Não foi possível guardar as preferências de notificação.');
      } finally {
        setSaving(false);
      }
    }, 400);
  };

  return (
    <form onSubmit={handleSave} className="bg-white dark:bg-[#1E293B] p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Bell className="w-5 h-5 text-[#FF6B00]" />
            <span>Gestão de Permissões de Notificação</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Escolha quais alertas e comunicações deseja receber via Notificações Push ou Email.
          </p>
        </div>

        {/* Browser Permission Status Pill */}
        <div className="flex items-center gap-2">
          {browserPermission === 'granted' ? (
            <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold border border-emerald-500/20 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Push do Navegador Ativo
            </span>
          ) : browserPermission === 'denied' ? (
            <span className="px-3 py-1 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 text-[10px] font-bold border border-red-500/20 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" /> Push Bloqueado no Navegador
            </span>
          ) : (
            <button
              type="button"
              onClick={handleRequestPushPermission}
              className="px-3 py-1.5 rounded-xl bg-[#FF6B00]/10 hover:bg-[#FF6B00]/20 text-[#FF6B00] border border-[#FF6B00]/30 font-bold text-xs transition-all flex items-center gap-1.5"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Ativar Push no Navegador</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Channel Toggles Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Push Channel Toggle */}
        <div className={`p-4 rounded-2xl border transition-all flex items-center justify-between ${
          prefs.pushEnabled 
            ? 'bg-orange-500/5 dark:bg-orange-950/20 border-orange-500/30' 
            : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${prefs.pushEnabled ? 'bg-[#FF6B00] text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-400'}`}>
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white">Notificações Push / Web</div>
              <div className="text-[10px] text-slate-500">Alertas instantâneos no ecrã e telemóvel</div>
            </div>
          </div>

          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={prefs.pushEnabled}
              onChange={() => handleToggle('pushEnabled')}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FF6B00]" />
          </label>
        </div>

        {/* Email Channel Toggle */}
        <div className={`p-4 rounded-2xl border transition-all flex items-center justify-between ${
          prefs.emailEnabled 
            ? 'bg-blue-500/5 dark:bg-blue-950/20 border-blue-500/30' 
            : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${prefs.emailEnabled ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-400'}`}>
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white">Notificações por Email</div>
              <div className="text-[10px] text-slate-500">Enviado para {user?.email}</div>
            </div>
          </div>

          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={prefs.emailEnabled}
              onChange={() => handleToggle('emailEnabled')}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600" />
          </label>
        </div>
      </div>

      {/* Detailed Notification Matrix Categories */}
      <div className="space-y-4 pt-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Tipos de Alerta & Canais Preferenciais
        </h3>

        <div className="space-y-3">
          {/* Item 1: Status do Pedido */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500 mt-0.5">
                <PackageCheck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">Estado de Encomenda & Entregas</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Avisos sobre aprovação de pagamento, envio pelo vendedor, código de rastreamento e confirmação de entrega.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 shrink-0 w-full sm:w-auto justify-end">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={prefs.orderStatusPush && prefs.pushEnabled}
                  disabled={!prefs.pushEnabled}
                  onChange={() => handleToggle('orderStatusPush')}
                  className="rounded text-[#FF6B00] focus:ring-[#FF6B00] w-4 h-4"
                />
                <span>Push</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={prefs.orderStatusEmail && prefs.emailEnabled}
                  disabled={!prefs.emailEnabled}
                  onChange={() => handleToggle('orderStatusEmail')}
                  className="rounded text-blue-600 focus:ring-blue-600 w-4 h-4"
                />
                <span>Email</span>
              </label>
            </div>
          </div>

          {/* Item 2: Novas Ofertas e Promoções */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-orange-500/10 text-[#FF6B00] mt-0.5">
                <Tag className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">Novas Ofertas & Descontos Exclusivos</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Cupons promocionais do ZUNGA Club, alertas de queda de preço nos Favoritos e campanhas sazonais.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 shrink-0 w-full sm:w-auto justify-end">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={prefs.newOffersPush && prefs.pushEnabled}
                  disabled={!prefs.pushEnabled}
                  onChange={() => handleToggle('newOffersPush')}
                  className="rounded text-[#FF6B00] focus:ring-[#FF6B00] w-4 h-4"
                />
                <span>Push</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={prefs.newOffersEmail && prefs.emailEnabled}
                  disabled={!prefs.emailEnabled}
                  onChange={() => handleToggle('newOffersEmail')}
                  className="rounded text-blue-600 focus:ring-blue-600 w-4 h-4"
                />
                <span>Email</span>
              </label>
            </div>
          </div>

          {/* Item 3: Atualizações da Loja */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-500 mt-0.5">
                <Store className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">Atualizações das Lojas Seguidas</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Lançamentos de novos produtos em vendedores parceiros e mensagens diretas sobre o catálogo.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 shrink-0 w-full sm:w-auto justify-end">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={prefs.storeUpdatesPush && prefs.pushEnabled}
                  disabled={!prefs.pushEnabled}
                  onChange={() => handleToggle('storeUpdatesPush')}
                  className="rounded text-[#FF6B00] focus:ring-[#FF6B00] w-4 h-4"
                />
                <span>Push</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={prefs.storeUpdatesEmail && prefs.emailEnabled}
                  disabled={!prefs.emailEnabled}
                  onChange={() => handleToggle('storeUpdatesEmail')}
                  className="rounded text-blue-600 focus:ring-blue-600 w-4 h-4"
                />
                <span>Email</span>
              </label>
            </div>
          </div>

          {/* Item 4: Segurança e Conta */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-purple-500/10 text-purple-500 mt-0.5">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">Segurança & Início de Sessão</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Alertas críticos de segurança, login em novos navegadores e verificação em duas etapas.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 shrink-0 w-full sm:w-auto justify-end">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={prefs.securityAlertsPush && prefs.pushEnabled}
                  disabled={!prefs.pushEnabled}
                  onChange={() => handleToggle('securityAlertsPush')}
                  className="rounded text-[#FF6B00] focus:ring-[#FF6B00] w-4 h-4"
                />
                <span>Push</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={prefs.securityAlertsEmail && prefs.emailEnabled}
                  disabled={!prefs.emailEnabled}
                  onChange={() => handleToggle('securityAlertsEmail')}
                  className="rounded text-blue-600 focus:ring-blue-600 w-4 h-4"
                />
                <span>Email</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="pt-2 flex items-center justify-between border-t border-slate-200 dark:border-slate-800">
        <div className="text-[11px] text-slate-400 flex items-center gap-1">
          <Info className="w-3.5 h-3.5 text-slate-400" />
          <span>Pode alterar as suas preferências a qualquer momento.</span>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-3 rounded-xl font-bold text-xs bg-[#FF6B00] hover:bg-[#e05e00] text-white shadow-lg shadow-[#FF6B00]/20 transition-all flex items-center gap-2 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? 'A guardar...' : 'Guardar Preferências'}
        </button>
      </div>
    </form>
  );
};
