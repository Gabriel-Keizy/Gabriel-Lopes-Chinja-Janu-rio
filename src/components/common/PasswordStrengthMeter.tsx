import React from 'react';
import { Check, X } from 'lucide-react';

interface Props {
  password: string;
}

export const PasswordStrengthMeter: React.FC<Props> = ({ password }) => {
  const hasMinLength = password.length >= 8;
  const hasNumber = /\d/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);

  const score = [hasMinLength, hasNumber, hasUpper, hasSpecial].filter(Boolean).length;

  const getLabel = () => {
    if (!password) return '';
    if (score <= 1) return 'Fraca';
    if (score === 2) return 'Média';
    if (score === 3) return 'Boa';
    return 'Muito Forte';
  };

  const getColorClass = () => {
    if (score <= 1) return 'bg-red-500';
    if (score === 2) return 'bg-amber-500';
    if (score === 3) return 'bg-blue-500';
    return 'bg-emerald-500';
  };

  if (!password) return null;

  return (
    <div className="mt-2 space-y-2 text-xs">
      <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 font-medium">
        <span>Força da palavra-passe:</span>
        <span className="font-semibold text-slate-800 dark:text-slate-200">{getLabel()}</span>
      </div>

      <div className="grid grid-cols-4 gap-1 h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
        <div className={`h-full transition-all duration-300 ${score >= 1 ? getColorClass() : 'bg-transparent'}`} />
        <div className={`h-full transition-all duration-300 ${score >= 2 ? getColorClass() : 'bg-transparent'}`} />
        <div className={`h-full transition-all duration-300 ${score >= 3 ? getColorClass() : 'bg-transparent'}`} />
        <div className={`h-full transition-all duration-300 ${score >= 4 ? getColorClass() : 'bg-transparent'}`} />
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-1 pt-1 text-[11px] text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-1.5">
          {hasMinLength ? <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> : <X className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
          <span className={hasMinLength ? 'text-emerald-700 dark:text-emerald-400 font-medium' : ''}>Pelo menos 8 caracteres</span>
        </div>
        <div className="flex items-center gap-1.5">
          {hasNumber ? <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> : <X className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
          <span className={hasNumber ? 'text-emerald-700 dark:text-emerald-400 font-medium' : ''}>Contém números</span>
        </div>
        <div className="flex items-center gap-1.5">
          {hasUpper ? <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> : <X className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
          <span className={hasUpper ? 'text-emerald-700 dark:text-emerald-400 font-medium' : ''}>Letra maiúscula</span>
        </div>
        <div className="flex items-center gap-1.5">
          {hasSpecial ? <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> : <X className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
          <span className={hasSpecial ? 'text-emerald-700 dark:text-emerald-400 font-medium' : ''}>Carácter especial</span>
        </div>
      </div>
    </div>
  );
};
