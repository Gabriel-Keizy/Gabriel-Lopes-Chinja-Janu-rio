import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { AlertCircle, CheckCircle, Mail, RefreshCw, X } from 'lucide-react';

export const EmailVerificationBanner: React.FC = () => {
  const { user, toggleEmailVerification, addToast } = useAuth();
  const [dismissed, setDismissed] = useState(false);
  const [resending, setResending] = useState(false);

  if (!user || user.email_confirmado || dismissed) return null;

  const handleResend = () => {
    setResending(true);
    setTimeout(() => {
      setResending(false);
      addToast('info', 'E-mail de Confirmação Reenviado', `Enviámos um novo link de confirmação para ${user.email}. Check a sua caixa de entrada.`);
    }, 1200);
  };

  return (
    <div className="bg-amber-500/10 border-b border-amber-500/20 text-amber-900 dark:text-amber-200 px-4 py-3 text-xs sm:text-sm">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
          <div>
            <span className="font-semibold">Verificação de E-mail Pendente:</span>{' '}
            O seu endereço de e-mail <strong className="underline">{user.email}</strong> ainda não foi confirmado. 
            Algumas operações de compra/venda encontram-se temporariamente limitadas.
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
          <button
            onClick={handleResend}
            disabled={resending}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white transition-colors disabled:opacity-50 shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
            {resending ? 'A enviar...' : 'Reenviar E-mail'}
          </button>

          <button
            onClick={toggleEmailVerification}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors shadow-sm"
            title="Simular clique no link do e-mail recebido"
          >
            <CheckCircle className="w-3.5 h-3.5" />
            Simular Confirmação
          </button>

          <button
            onClick={() => setDismissed(true)}
            className="p-1 text-amber-700 dark:text-amber-300 hover:opacity-80 transition-opacity"
            aria-label="Fechar aviso"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
