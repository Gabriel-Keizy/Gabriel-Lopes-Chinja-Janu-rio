import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Phone, Mail, MapPin, Calendar, Camera, Lock, CheckCircle2, AlertCircle, Save, Store, ShieldCheck, KeyRound } from 'lucide-react';
import { PasswordStrengthMeter } from '../components/common/PasswordStrengthMeter';
import { NotificationPermissionsManager } from '../components/notifications/NotificationPermissionsManager';
import { TwoFactorAuthManager } from '../components/security/TwoFactorAuthManager';
import { motion } from 'motion/react';

interface Props {
  onNavigate: (path: string) => void;
}

export const ProfilePage: React.FC<Props> = ({ onNavigate }) => {
  const { user, updateUserProfile, resetPasswordWithToken, addToast } = useAuth();

  if (!user) return null;

  // Form states
  const [nome, setNome] = useState(user.nome);
  const [telefone, setTelefone] = useState(user.telefone);
  const [foto, setFoto] = useState(user.foto);
  const [rua, setRua] = useState(user.endereco?.rua || '');
  const [cidade, setCidade] = useState(user.endereco?.cidade || 'Luanda');
  const [codigoPostal, setCodigoPostal] = useState(user.endereco?.codigo_postal || '');
  const [pais, setPais] = useState(user.endereco?.pais || 'Angola');
  const [nomeLoja, setNomeLoja] = useState(user.nome_loja || '');

  // Password change form
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [changingPass, setChangingPass] = useState(false);

  // Avatar presets
  const AVATAR_PRESETS = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
    'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=250',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=250',
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=250',
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=250'
  ];

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdatingProfile(true);

    const res = await updateUserProfile({
      nome,
      telefone,
      foto,
      nome_loja: user.tipo === 'vendedor' ? nomeLoja : undefined,
      endereco: {
        rua,
        cidade,
        codigo_postal: codigoPostal,
        pais
      }
    });

    setUpdatingProfile(false);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      addToast('error', 'Palavra-passe Curta', 'A palavra-passe deve ter pelo menos 8 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      addToast('error', 'Não Coincidem', 'A confirmação de palavra-passe não coincide.');
      return;
    }

    setChangingPass(true);
    const res = await resetPasswordWithToken(newPassword);
    setChangingPass(false);

    if (res.success) {
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  const formatDate = (isoString: string) => {
    try {
      return new Date(isoString).toLocaleDateString('pt-AO', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      {/* Header card with user metadata */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-[#1E293B] p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
      >
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <div className="relative group">
            <img
              src={foto}
              alt={user.nome}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover ring-4 ring-[#FF6B00]/20 shadow-md"
            />
            <div className="absolute -bottom-2 -right-2 p-2 bg-[#FF6B00] text-white rounded-xl shadow-md cursor-pointer hover:bg-[#e05e00] transition-colors">
              <Camera className="w-4 h-4" />
            </div>
          </div>

          <div className="space-y-1.5 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h1 className="text-2xl font-black text-slate-900 dark:text-white">{user.nome}</h1>
              <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                user.tipo === 'cliente'
                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                  : user.tipo === 'vendedor'
                  ? 'bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300'
                  : 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300'
              }`}>
                {user.tipo}
              </span>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center sm:justify-start gap-1.5">
              <Mail className="w-3.5 h-3.5 text-slate-400" />
              {user.email}
            </p>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 pt-2 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#FF6B00]" />
                <span>Membro desde: {formatDate(user.created_at)}</span>
              </div>

              <div className="flex items-center gap-1">
                <span className={`w-2 h-2 rounded-full ${user.estado === 'ativo' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                <span className="font-semibold capitalize">Estado: {user.estado}</span>
              </div>

              <div className="flex items-center gap-1">
                {user.email_confirmado ? (
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Email Confirmado
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold">
                    <AlertCircle className="w-3.5 h-3.5" /> Email Pendente
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <button
            onClick={() => onNavigate('/gestao-conta')}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-[#FF6B00] transition-colors flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4 text-[#FF6B00]" />
            Gestão da Conta
          </button>
        </div>
      </motion.div>

      {/* Grid containing Profile Form and Password Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (2 cols): Main Profile Form */}
        <div className="lg:col-span-2 space-y-8">
          <form onSubmit={handleSaveProfile} className="bg-white dark:bg-[#1E293B] p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <User className="w-5 h-5 text-[#FF6B00]" />
                Informações Pessoais
              </h2>
              <span className="text-xs text-slate-400">Edite os seus dados de utilizador</span>
            </div>

            {/* Avatar Selector Presets */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                Escolher Avatar de Perfil
              </label>
              <div className="flex flex-wrap items-center gap-3">
                {AVATAR_PRESETS.map((presetUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setFoto(presetUrl)}
                    className={`relative rounded-xl overflow-hidden p-0.5 border-2 transition-all ${
                      foto === presetUrl ? 'border-[#FF6B00] scale-105' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={presetUrl} alt="Avatar Preset" className="w-12 h-12 rounded-lg object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Form Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                  Nome Completo
                </label>
                <input
                  type="text"
                  required
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FF6B00]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                  Número de Telefone
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="tel"
                    required
                    value={telefone}
                    onChange={(e) => setTelefone(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FF6B00]"
                  />
                </div>
              </div>
            </div>

            {/* Seller Specific Field */}
            {user.tipo === 'vendedor' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Store className="w-4 h-4 text-[#FF6B00]" />
                  Nome da Loja Virtual
                </label>
                <input
                  type="text"
                  value={nomeLoja}
                  onChange={(e) => setNomeLoja(e.target.value)}
                  placeholder="Ex: Zunga Electrónica Store"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FF6B00]"
                />
              </div>
            )}

            {/* Address Header & Fields */}
            <div className="pt-2">
              <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#FF6B00]" />
                Endereço de Entrega / Sede
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <input
                    type="text"
                    value={rua}
                    onChange={(e) => setRua(e.target.value)}
                    placeholder="Rua, Número de Casa / Bairro"
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FF6B00]"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    value={cidade}
                    onChange={(e) => setCidade(e.target.value)}
                    placeholder="Cidade (ex: Luanda, Benguela)"
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FF6B00]"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    value={pais}
                    onChange={(e) => setPais(e.target.value)}
                    placeholder="País (ex: Angola)"
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FF6B00]"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={updatingProfile}
                className="px-6 py-3 rounded-xl font-bold text-xs bg-[#FF6B00] hover:bg-[#e05e00] text-white shadow-lg shadow-[#FF6B00]/20 transition-all flex items-center gap-2 disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {updatingProfile ? 'A guardar...' : 'Guardar Alterações'}
              </button>
            </div>
          </form>
        </div>

        {/* Right Column (1 col): Change Password Form */}
        <div className="space-y-6">
          <form onSubmit={handleChangePassword} className="bg-white dark:bg-[#1E293B] p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
              <Lock className="w-4 h-4 text-[#FF6B00]" />
              Alterar Palavra-passe
            </h3>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                Nova Palavra-passe
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Mínimo 8 caracteres"
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FF6B00]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                Confirmar Nova Palavra-passe
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repita a palavra-passe"
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FF6B00]"
              />
            </div>

            <PasswordStrengthMeter password={newPassword} />

            <button
              type="submit"
              disabled={changingPass}
              className="w-full py-3 px-4 rounded-xl font-bold text-xs bg-slate-900 dark:bg-slate-700 text-white hover:bg-slate-800 transition-colors disabled:opacity-50"
            >
              {changingPass ? 'A atualizar...' : 'Atualizar Palavra-passe'}
            </button>
          </form>
        </div>
      </div>

      {/* Notification Permissions Manager */}
      <NotificationPermissionsManager />

      {/* Two-Factor Authentication (2FA) Manager */}
      <TwoFactorAuthManager />
    </div>
  );
};
