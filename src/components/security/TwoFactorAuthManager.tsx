import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  Shield, 
  ShieldCheck, 
  ShieldAlert, 
  Smartphone, 
  MessageSquare, 
  QrCode, 
  KeyRound, 
  Copy, 
  CheckCircle2, 
  RefreshCw, 
  AlertTriangle, 
  Lock, 
  X, 
  ArrowRight,
  Download,
  Info
} from 'lucide-react';

export interface TwoFactorState {
  enabled: boolean;
  method: 'authenticator' | 'sms';
  phoneNumber: string;
  secretKey: string;
  backupCodes: string[];
  setupDate: string | null;
}

const DEFAULT_SECRET = 'ZUNGA-7X9K-3P2M-4A8W';
const DEFAULT_BACKUP_CODES = [
  '9821-4412',
  '3019-8824',
  '5102-9931',
  '7741-2098',
  '1209-6653',
  '4321-8765'
];

export const TwoFactorAuthManager: React.FC = () => {
  const { user, addToast } = useAuth();
  const storageKey = user ? `zunga_2fa_${user.id}` : 'zunga_2fa_guest';

  const [twoFactorState, setTwoFactorState] = useState<TwoFactorState>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error reading 2FA state from localStorage', e);
    }
    return {
      enabled: false,
      method: 'authenticator',
      phoneNumber: user?.telefone || '+244 923 000 111',
      secretKey: DEFAULT_SECRET,
      backupCodes: DEFAULT_BACKUP_CODES,
      setupDate: null
    };
  });

  // Setup Wizard Modal State
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1); // 1: Choose method, 2: Setup (QR / SMS), 3: Verify Code, 4: Backup codes
  const [selectedMethod, setSelectedMethod] = useState<'authenticator' | 'sms'>('authenticator');
  const [inputPhone, setInputPhone] = useState(twoFactorState.phoneNumber);
  const [verificationCode, setVerificationCode] = useState('');
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [copiedBackup, setCopiedBackup] = useState(false);

  const handleOpenWizard = () => {
    setStep(1);
    setVerificationCode('');
    setIsWizardOpen(true);
  };

  const handleCopySecret = () => {
    navigator.clipboard.writeText(twoFactorState.secretKey);
    setCopiedSecret(true);
    addToast('success', 'Chave Copiada!', 'A chave de segurança foi copiada para a área de transferência.');
    setTimeout(() => setCopiedSecret(false), 3000);
  };

  const handleCopyBackupCodes = () => {
    navigator.clipboard.writeText(twoFactorState.backupCodes.join('\n'));
    setCopiedBackup(true);
    addToast('success', 'Códigos Copiados!', 'Guarde os seus códigos de recuperação num local seguro.');
    setTimeout(() => setCopiedBackup(false), 3000);
  };

  const handleVerifyAndEnable = (e: React.FormEvent) => {
    e.preventDefault();
    if (verificationCode.trim().length !== 6) {
      addToast('error', 'Código Inválido', 'Introduza o código de 6 dígitos gerado pela sua aplicação de autenticação ou recebido por SMS.');
      return;
    }

    // Success state creation
    const newState: TwoFactorState = {
      ...twoFactorState,
      enabled: true,
      method: selectedMethod,
      phoneNumber: inputPhone,
      setupDate: new Date().toLocaleDateString('pt-AO')
    };

    setTwoFactorState(newState);
    localStorage.setItem(storageKey, JSON.stringify(newState));
    setStep(4); // Move to backup codes
    addToast('success', '2FA Ativado com Sucesso!', 'A verificação em duas etapas está agora ativa na sua conta ZUNGA.');
  };

  const handleDisable2FA = () => {
    if (window.confirm('Tem a certeza de que deseja desativar a Autenticação de Dois Fatores? A sua conta ficará mais vulnerável.')) {
      const newState: TwoFactorState = {
        ...twoFactorState,
        enabled: false,
        setupDate: null
      };
      setTwoFactorState(newState);
      localStorage.setItem(storageKey, JSON.stringify(newState));
      addToast('info', '2FA Desativado', 'A verificação em duas etapas foi desativada.');
    }
  };

  return (
    <div className="bg-white dark:bg-[#1E293B] p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 text-xs font-bold uppercase tracking-wider mb-1">
            <Shield className="w-3.5 h-3.5" /> Segurança Avançada
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>Autenticação de Dois Fatores (2FA)</span>
            {twoFactorState.enabled && (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold border border-emerald-500/20 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> Ativo
              </span>
            )}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Adicione uma camada extra de proteção exigindo um código de verificação além da sua palavra-passe no início de sessão.
          </p>
        </div>

        {/* Action Toggle Button */}
        <div>
          {twoFactorState.enabled ? (
            <button
              onClick={handleDisable2FA}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/20 transition-all flex items-center gap-1.5"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Desativar 2FA</span>
            </button>
          ) : (
            <button
              onClick={handleOpenWizard}
              className="px-5 py-2.5 rounded-xl font-bold text-xs bg-[#FF6B00] hover:bg-[#e05e00] text-white shadow-lg shadow-[#FF6B00]/20 transition-all flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Configurar 2FA</span>
            </button>
          )}
        </div>
      </div>

      {/* 2FA Current Active Status Overview Card */}
      {twoFactorState.enabled ? (
        <div className="p-5 rounded-2xl bg-emerald-500/5 dark:bg-emerald-950/20 border border-emerald-500/30 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/30">
                {twoFactorState.method === 'authenticator' ? <QrCode className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  Método Ativo: {twoFactorState.method === 'authenticator' ? 'App de Autenticação (TOTP)' : 'SMS para Telemóvel'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {twoFactorState.method === 'authenticator' 
                    ? 'Códigos de 6 dígitos gerados no Google Authenticator ou Authy.' 
                    : `SMS enviados para o número ${twoFactorState.phoneNumber}`}
                </p>
              </div>
            </div>

            <span className="text-[11px] font-bold text-slate-400 bg-white dark:bg-slate-800 px-3 py-1 rounded-xl border border-slate-200 dark:border-slate-700">
              Ativado em {twoFactorState.setupDate}
            </span>
          </div>

          {/* Backup Codes Display */}
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <KeyRound className="w-4 h-4 text-[#FF6B00]" />
                <span>Códigos de Recuperação de Emergência</span>
              </div>
              <button
                onClick={handleCopyBackupCodes}
                className="text-xs font-bold text-[#FF6B00] hover:underline flex items-center gap-1"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedBackup ? 'Copiado!' : 'Copiar Todos'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-xs font-bold text-slate-700 dark:text-slate-300">
              {twoFactorState.backupCodes.map((code, idx) => (
                <div key={idx} className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-center border border-slate-200/80 dark:border-slate-700">
                  {code}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Inactive Explanatory State */
        <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-orange-500/10 text-[#FF6B00]">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">App de Autenticação (Recomendado)</h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Utilize o Google Authenticator, Authy ou Microsoft Authenticator para gerar códigos offline.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-500">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">Mensagem SMS</h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Receba um código de verificação por SMS no seu telemóvel registado em Angola (+244).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Setup Wizard Modal */}
      {isWizardOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative space-y-6">
            <button
              onClick={() => setIsWizardOpen(false)}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Step Indicators */}
            <div className="flex items-center justify-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-4">
              {[1, 2, 3, 4].map((s) => (
                <div
                  key={s}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    step === s
                      ? 'bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/30'
                      : step > s
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                  }`}
                >
                  {step > s ? <CheckCircle2 className="w-4 h-4" /> : s}
                </div>
              ))}
            </div>

            {/* Step 1: Choose Method */}
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Passo 1: Escolha o Método de Autenticação
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Selecione como prefere receber ou gerar os seus códigos de acesso de segurança.
                  </p>
                </div>

                <div className="space-y-3">
                  <div
                    onClick={() => setSelectedMethod('authenticator')}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                      selectedMethod === 'authenticator'
                        ? 'bg-orange-500/5 border-[#FF6B00] ring-2 ring-[#FF6B00]/20'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-xl bg-orange-500/10 text-[#FF6B00]">
                        <QrCode className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-bold text-xs text-slate-900 dark:text-white">App de Autenticação (TOTP)</div>
                        <div className="text-[11px] text-slate-500">Google Authenticator, Authy, etc.</div>
                      </div>
                    </div>
                    <span className="text-[10px] uppercase font-bold text-[#FF6B00]">Recomendado</span>
                  </div>

                  <div
                    onClick={() => setSelectedMethod('sms')}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                      selectedMethod === 'sms'
                        ? 'bg-blue-500/5 border-blue-600 ring-2 ring-blue-600/20'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-xl bg-blue-500/10 text-blue-600">
                        <MessageSquare className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-bold text-xs text-slate-900 dark:text-white">Verificação por SMS</div>
                        <div className="text-[11px] text-slate-500">Enviar código para o seu telemóvel</div>
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setStep(2)}
                  className="w-full py-3 rounded-xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-xs shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <span>Continuar</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Step 2: Setup Details (QR Code or Phone SMS) */}
            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Passo 2: Configurar {selectedMethod === 'authenticator' ? 'App de Autenticação' : 'Número de SMS'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {selectedMethod === 'authenticator'
                      ? 'Digitalize o código QR abaixo na sua aplicação de autenticação ou introduza a chave secreta.'
                      : 'Confirme o número de telemóvel para receber o código SMS de verificação.'}
                  </p>
                </div>

                {selectedMethod === 'authenticator' ? (
                  <div className="space-y-4 text-center">
                    {/* Simulated Graphic QR Code */}
                    <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-inner inline-block mx-auto">
                      <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=otpauth://totp/ZUNGA:${user?.email || 'utilizador'}?secret=${twoFactorState.secretKey}&issuer=ZUNGA_Angola`}
                        alt="QR Code 2FA ZUNGA"
                        className="w-44 h-44 mx-auto"
                      />
                    </div>

                    <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
                        {twoFactorState.secretKey}
                      </span>
                      <button
                        onClick={handleCopySecret}
                        className="text-[#FF6B00] font-bold text-xs hover:underline flex items-center gap-1"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>{copiedSecret ? 'Copiado' : 'Copiar'}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                      Número de Telemóvel (+244)
                    </label>
                    <input
                      type="text"
                      value={inputPhone}
                      onChange={(e) => setInputPhone(e.target.value)}
                      placeholder="+244 923 000 000"
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-mono font-bold"
                    />
                    <p className="text-[11px] text-slate-400">
                      Iremos enviar um SMS com um código de verificação de 6 dígitos.
                    </p>
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setStep(1)}
                    className="w-1/3 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-xs"
                  >
                    Voltar
                  </button>
                  <button
                    onClick={() => setStep(3)}
                    className="w-2/3 py-3 rounded-xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-xs shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    <span>Seguinte</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Verification Code Input */}
            {step === 3 && (
              <form onSubmit={handleVerifyAndEnable} className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Passo 3: Confirmar Código de Verificação
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Introduza o código de 6 dígitos gerado pela sua aplicação ou recebido por SMS.
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 text-center">
                    Código de 6 dígitos (Ex: 123456)
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="000000"
                    className="w-full text-center tracking-[0.5em] font-mono text-2xl font-black px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-[#FF6B00] focus:ring-2 focus:ring-[#FF6B00]/30"
                  />
                  <p className="text-[11px] text-slate-400 text-center">
                    Dica: Para teste, introduza quaisquer 6 dígitos (ex: 123456).
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="w-1/3 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-xs"
                  >
                    Voltar
                  </button>
                  <button
                    type="submit"
                    className="w-2/3 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center gap-2"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Ativar e Confirmar</span>
                  </button>
                </div>
              </form>
            )}

            {/* Step 4: Backup Codes Output */}
            {step === 4 && (
              <div className="space-y-6 text-center">
                <div className="w-16 h-16 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto">
                  <ShieldCheck className="w-10 h-10" />
                </div>

                <div className="space-y-1">
                  <h3 className="text-xl font-black text-slate-900 dark:text-white">
                    2FA Ativado com Sucesso!
                  </h3>
                  <p className="text-xs text-slate-500">
                    Guarde estes códigos de recuperação num local seguro. Se perder o telemóvel, poderá usá-los para aceder à sua conta.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="grid grid-cols-2 gap-2 font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
                    {twoFactorState.backupCodes.map((c, i) => (
                      <div key={i} className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                        {c}
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={handleCopyBackupCodes}
                    className="w-full py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 font-bold text-xs text-slate-800 dark:text-slate-200 flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Copy className="w-3.5 h-3.5 text-[#FF6B00]" />
                    <span>{copiedBackup ? 'Códigos Copiados!' : 'Copiar Códigos de Recuperação'}</span>
                  </button>
                </div>

                <button
                  onClick={() => setIsWizardOpen(false)}
                  className="w-full py-3 rounded-xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-xs shadow-lg transition-all"
                >
                  Concluir
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
