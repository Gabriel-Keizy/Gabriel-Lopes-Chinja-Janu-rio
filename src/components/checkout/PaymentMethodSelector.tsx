import React, { useState } from 'react';
import { PaymentMethodType } from '../../types/checkout';
import { 
  CreditCard, 
  Smartphone, 
  Building, 
  Wallet, 
  Sparkles, 
  Upload, 
  CheckCircle2, 
  Lock, 
  ShieldCheck, 
  HelpCircle,
  FileCheck
} from 'lucide-react';

interface PaymentMethodSelectorProps {
  selectedMethod: PaymentMethodType;
  onSelectMethod: (method: PaymentMethodType) => void;
  phoneMcx: string;
  setPhoneMcx: (val: string) => void;
  paymentProofName?: string;
  onUploadProof?: (fileName: string) => void;
  grandTotal: number;
}

export const PaymentMethodSelector: React.FC<PaymentMethodSelectorProps> = ({
  selectedMethod,
  onSelectMethod,
  phoneMcx,
  setPhoneMcx,
  paymentProofName,
  onUploadProof,
  grandTotal,
}) => {
  const [proofFile, setProofFile] = useState<string>(paymentProofName || '');

  const activeMethods = [
    {
      id: 'mcx' as PaymentMethodType,
      title: 'Multicaixa Express',
      description: 'Autorização instantânea através da aplicação Multicaixa Express no seu telemóvel',
      isMvp: true,
      badge: 'Recomendado',
      icon: Smartphone,
    },
    {
      id: 'pay_on_delivery' as PaymentMethodType,
      title: 'Pagamento na Entrega (TPA / Dinheiro)',
      description: 'Pague ao estafeta no momento da recepção do seu pedido via TPA ou Dinheiro em mão',
      isMvp: true,
      badge: 'Zero Risco',
      icon: CreditCard,
    },
    {
      id: 'bank_transfer' as PaymentMethodType,
      title: 'Transferência Bancária / Depósito',
      description: 'Efectue transferência por IBAN (BAI, BFA, BCI, BNI) e anexar o comprovativo',
      isMvp: true,
      badge: 'Angola IBAN',
      icon: Building,
    },
    {
      id: 'zungapay' as PaymentMethodType,
      title: 'ZUNGA Pay Wallet',
      description: 'Utilize o saldo da sua conta ZUNGA Pay ou os pontos de Cashback acumulados',
      isMvp: true,
      badge: 'Instantâneo',
      icon: Sparkles,
    },
  ];

  const futureMethods = [
    { id: 'unitel_money', title: 'Unitel Money', badge: 'Brevemente' },
    { id: 'ekwanza', title: 'E-Kwanza (BAI)', badge: 'Brevemente' },
    { id: 'card', title: 'Cartão Visa / Mastercard', badge: 'Brevemente' },
    { id: 'paypal', title: 'PayPal / Stripe', badge: 'Brevemente' },
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setProofFile(file.name);
      if (onUploadProof) onUploadProof(file.name);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-[#FF6B00]" />
          <span>Forma de Pagamento Pretendida</span>
        </h3>
        <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
          <Lock className="w-3.5 h-3.5" />
          <span>Pagamento 100% Seguro</span>
        </span>
      </div>

      {/* Active MVP Methods Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {activeMethods.map((m) => {
          const isSelected = selectedMethod === m.id;
          const IconComp = m.icon;

          return (
            <div
              key={m.id}
              onClick={() => onSelectMethod(m.id)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer relative flex flex-col justify-between ${
                isSelected
                  ? 'border-[#FF6B00] bg-orange-50/40 dark:bg-orange-950/20 shadow-md ring-2 ring-[#FF6B00]/20'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="w-9 h-9 rounded-xl bg-orange-100 dark:bg-orange-950 text-[#FF6B00] flex items-center justify-center">
                    <IconComp className="w-5 h-5" />
                  </div>

                  <span className="px-2 py-0.5 rounded-full bg-orange-100 dark:bg-orange-950 text-[#FF6B00] text-[10px] font-bold">
                    {m.badge}
                  </span>
                </div>

                <h4 className="text-xs font-black text-slate-900 dark:text-white mb-1">
                  {m.title}
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                  {m.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Details for Selected Payment Option */}
      {selectedMethod === 'mcx' && (
        <div className="p-4 rounded-2xl bg-orange-50/60 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-900/50 space-y-3 animate-in fade-in duration-200">
          <div className="flex items-center gap-2 text-xs font-bold text-[#FF6B00]">
            <Smartphone className="w-4 h-4" />
            <span>Pagamento via Multicaixa Express</span>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
              Número de Telemóvel registado no Multicaixa Express *
            </label>
            <input
              type="tel"
              value={phoneMcx}
              onChange={(e) => setPhoneMcx(e.target.value)}
              placeholder="Ex: 923 000 000"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono font-bold text-slate-900 dark:text-white"
            />
          </div>

          <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
            Ao clicar em &quot;Confirmar Encomenda&quot;, enviaremos uma notificação para o seu telemóvel para autorizar o valor de <strong className="text-[#FF6B00]">{grandTotal.toLocaleString('pt-AO')} Kz</strong> na app Multicaixa Express.
          </p>
        </div>
      )}

      {selectedMethod === 'bank_transfer' && (
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Building className="w-4 h-4 text-[#FF6B00]" />
              <span>Coordenadas Bancárias ZUNGA (IBAN)</span>
            </h4>
            <span className="text-[10px] text-slate-400">Sociedade de Pagamentos ZUNGA Lda</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <div className="text-[10px] text-slate-400 font-bold uppercase">Banco BAI</div>
              <div className="font-mono font-bold text-slate-900 dark:text-white text-[11px] select-all">
                AO06 0040 0000 1234 5678 1015 4
              </div>
            </div>

            <div className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <div className="text-[10px] text-slate-400 font-bold uppercase">Banco BFA</div>
              <div className="font-mono font-bold text-slate-900 dark:text-white text-[11px] select-all">
                AO06 0006 0000 8765 4321 2020 9
              </div>
            </div>
          </div>

          {/* Upload Proof */}
          <div className="space-y-1.5 pt-2">
            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">
              Anexar Comprovativo de Transferência (Opcional no momento):
            </label>

            <div className="flex items-center gap-3">
              <label className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-dashed border-slate-300 dark:border-slate-700 hover:border-[#FF6B00] cursor-pointer text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2 transition-colors">
                <Upload className="w-4 h-4 text-[#FF6B00]" />
                <span>{proofFile ? 'Alterar Ficheiro' : 'Carregar Comprovativo (PDF/Imagem)'}</span>
                <input type="file" accept="image/*,.pdf" onChange={handleFileChange} className="hidden" />
              </label>

              {proofFile && (
                <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <FileCheck className="w-4 h-4" />
                  <span className="truncate max-w-[180px]">{proofFile}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {selectedMethod === 'zungapay' && (
        <div className="p-4 rounded-2xl bg-slate-900 text-white border border-slate-800 space-y-2 animate-in fade-in duration-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-black text-xs text-[#FF6B00]">
              <Sparkles className="w-4 h-4" />
              <span>Carteira ZUNGA Pay</span>
            </div>
            <span className="text-xs font-bold text-emerald-400">Saldo Disponível: 150.000 Kz</span>
          </div>
          <p className="text-xs text-slate-300">
            O valor de {grandTotal.toLocaleString('pt-AO')} Kz será debitado instantaneamente da sua carteira digital ZUNGA.
          </p>
        </div>
      )}

      {/* Future Integration Section */}
      <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
        <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
          <span>Próximos Métodos (Preparados para Integração)</span>
        </h4>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {futureMethods.map((m) => (
            <div
              key={m.id}
              className="p-3 rounded-xl border border-slate-200 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-900/40 opacity-60 cursor-not-allowed flex flex-col justify-between"
            >
              <span className="text-xs font-bold text-slate-600 dark:text-slate-400">{m.title}</span>
              <span className="text-[9px] font-bold text-slate-400 uppercase mt-1">{m.badge}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
