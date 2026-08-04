import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  CreditCard, 
  Smartphone, 
  Building2, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  ShieldCheck, 
  Lock, 
  Star, 
  Copy, 
  Info, 
  PlusCircle, 
  X, 
  AlertCircle,
  QrCode,
  Zap,
  Check
} from 'lucide-react';

export type PaymentType = 'MULTICAIXA_EXPRESS' | 'IBAN' | 'CARTAO';

export interface SavedPaymentMethod {
  id: string;
  tipo: PaymentType;
  titulo: string;
  subtitulo: string;
  isDefault: boolean;
  bancoNome?: string;
  numeroTelefone?: string;
  iban?: string;
  titular?: string;
  ultimosDigitos?: string;
  validadeCartao?: string;
  bandeira?: 'MULTICAIXA' | 'VISA' | 'MASTERCARD';
  created_at: string;
}

const INITIAL_PAYMENT_METHODS: SavedPaymentMethod[] = [
  {
    id: 'pay-1',
    tipo: 'MULTICAIXA_EXPRESS',
    titulo: 'Multicaixa Express Principal',
    subtitulo: '+244 923 *** 456',
    numeroTelefone: '923 456 789',
    isDefault: true,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString()
  },
  {
    id: 'pay-2',
    tipo: 'IBAN',
    titulo: 'Conta Bancária BAI (Kwanza)',
    subtitulo: 'AO06 0040 0000 1234 5678 1014 5',
    bancoNome: 'Banco Angolano de Investimentos (BAI)',
    iban: 'AO06.0040.0000.1234.5678.1014.5',
    titular: 'Manuel Gabriel dos Santos',
    isDefault: false,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15).toISOString()
  },
  {
    id: 'pay-3',
    tipo: 'CARTAO',
    titulo: 'Cartão Multicaixa / Visa',
    subtitulo: '•••• •••• •••• 4092',
    ultimosDigitos: '4092',
    validadeCartao: '08/28',
    bandeira: 'MULTICAIXA',
    isDefault: false,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString()
  }
];

export const PaymentMethodsManager: React.FC = () => {
  const { user, addToast } = useAuth();

  const [methods, setMethods] = useState<SavedPaymentMethod[]>(INITIAL_PAYMENT_METHODS);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedType, setSelectedType] = useState<PaymentType>('MULTICAIXA_EXPRESS');

  // New Method Form States
  const [phone, setPhone] = useState('');
  const [bankName, setBankName] = useState('BAI');
  const [ibanInput, setIbanInput] = useState('');
  const [accountHolder, setAccountHolder] = useState(user?.nome || '');
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState(user?.nome || '');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [setAsDefault, setSetAsDefault] = useState(false);

  // Set default method
  const handleSetDefault = (id: string) => {
    setMethods(prev => prev.map(m => ({
      ...m,
      isDefault: m.id === id
    })));
    addToast('success', 'Método Principal Atualizado', 'Este método de pagamento será selecionado automaticamente no checkout.');
  };

  // Remove method
  const handleRemoveMethod = (id: string) => {
    const target = methods.find(m => m.id === id);
    setMethods(prev => prev.filter(m => m.id !== id));
    addToast('info', 'Método Removido', `O método "${target?.titulo}" foi removido dos seus métodos guardados.`);
  };

  // Copy IBAN
  const handleCopyIBAN = (ibanText: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(ibanText);
      addToast('success', 'IBAN Copiado', 'IBAN copiado para a área de transferência.');
    }
  };

  // Submit New Payment Method
  const handleAddPaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let newMethod: SavedPaymentMethod;

    if (selectedType === 'MULTICAIXA_EXPRESS') {
      if (!phone || phone.length < 9) {
        addToast('error', 'Número Inválido', 'Insira um número de telefone válido associado ao Multicaixa Express em Angola.');
        return;
      }
      newMethod = {
        id: `pay-${Date.now()}`,
        tipo: 'MULTICAIXA_EXPRESS',
        titulo: `Multicaixa Express (${phone.slice(-3)})`,
        subtitulo: `+244 ${phone}`,
        numeroTelefone: phone,
        isDefault: setAsDefault || methods.length === 0,
        created_at: new Date().toISOString()
      };
    } else if (selectedType === 'IBAN') {
      if (!ibanInput || ibanInput.length < 15) {
        addToast('error', 'IBAN Inválido', 'Por favor insira um IBAN angolano válido (Iniciando por AO06).');
        return;
      }
      newMethod = {
        id: `pay-${Date.now()}`,
        tipo: 'IBAN',
        titulo: `Conta ${bankName}`,
        subtitulo: ibanInput.toUpperCase(),
        bancoNome: bankName,
        iban: ibanInput.toUpperCase(),
        titular: accountHolder,
        isDefault: setAsDefault || methods.length === 0,
        created_at: new Date().toISOString()
      };
    } else {
      if (!cardNumber || cardNumber.length < 12) {
        addToast('error', 'Cartão Inválido', 'Insira um número de cartão válido.');
        return;
      }
      const last4 = cardNumber.slice(-4);
      newMethod = {
        id: `pay-${Date.now()}`,
        tipo: 'CARTAO',
        titulo: `Cartão de Débito/Crédito (•••• ${last4})`,
        subtitulo: `Validade: ${cardExpiry || '12/28'}`,
        ultimosDigitos: last4,
        validadeCartao: cardExpiry || '12/28',
        bandeira: cardNumber.startsWith('4') ? 'VISA' : 'MULTICAIXA',
        isDefault: setAsDefault || methods.length === 0,
        created_at: new Date().toISOString()
      };
    }

    if (newMethod.isDefault) {
      setMethods(prev => prev.map(m => ({ ...m, isDefault: false })).concat(newMethod));
    } else {
      setMethods(prev => [...prev, newMethod]);
    }

    setShowAddModal(false);
    // Reset form
    setPhone('');
    setIbanInput('');
    setCardNumber('');
    setCardExpiry('');
    setCardCvc('');
    addToast('success', 'Método Adicionado!', 'O seu método de pagamento foi guardado em segurança.');
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white p-6 rounded-3xl border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#FF6B00]/20 border border-[#FF6B00]/30 flex items-center justify-center text-[#FF6B00] shrink-0">
            <Lock className="w-6 h-6" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black tracking-tight">Métodos de Pagamento Guardados</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black uppercase tracking-wider border border-emerald-500/30">
                Seguro BNA & EMIS
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Gira as suas opções de Multicaixa Express, contas bancárias IBAN e cartões para pagar em 1-clique no marketplace.
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-5 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-[#FF6B00]/30 transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Adicionar Novo Método</span>
        </button>
      </div>

      {/* Security Info Card */}
      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-slate-600 dark:text-slate-300">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0" />
          <span>
            Os seus dados bancários e de pagamento são encriptados de ponta a ponta em conformidade com as normas EMIS e PCI-DSS Angola.
          </span>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 shrink-0">
          <span>EMIS</span> • <span>Multicaixa</span> • <span>SSL 256-bit</span>
        </div>
      </div>

      {/* Saved Payment Methods List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {methods.map((method) => {
          const isExpress = method.tipo === 'MULTICAIXA_EXPRESS';
          const isIBAN = method.tipo === 'IBAN';
          const isCard = method.tipo === 'CARTAO';

          return (
            <div
              key={method.id}
              className={`p-6 rounded-3xl border transition-all duration-300 relative flex flex-col justify-between space-y-4 ${
                method.isDefault
                  ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white border-slate-700 shadow-xl'
                  : 'bg-white dark:bg-[#1E293B] text-slate-900 dark:text-white border-slate-200 dark:border-slate-800 shadow-sm hover:border-[#FF6B00]/40'
              }`}
            >
              {/* Default Badge Header */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className={`p-2.5 rounded-2xl ${
                    method.isDefault 
                      ? 'bg-[#FF6B00] text-white' 
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}>
                    {isExpress && <Smartphone className="w-5 h-5" />}
                    {isIBAN && <Building2 className="w-5 h-5" />}
                    {isCard && <CreditCard className="w-5 h-5" />}
                  </div>

                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider block opacity-75">
                      {isExpress ? 'Multicaixa Express' : isIBAN ? 'Transferência IBAN' : 'Cartão de Débito/Crédito'}
                    </span>
                    <h3 className="font-extrabold text-sm line-clamp-1">
                      {method.titulo}
                    </h3>
                  </div>
                </div>

                {method.isDefault && (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-wider border border-emerald-500/30 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Principal</span>
                  </span>
                )}
              </div>

              {/* Subtitle / Number */}
              <div className="p-3 rounded-2xl bg-black/10 dark:bg-black/30 border border-white/5 space-y-1">
                <div className="text-xs font-mono font-bold tracking-wide break-all">
                  {method.subtitulo}
                </div>
                {method.titular && (
                  <div className="text-[10px] opacity-70 uppercase tracking-wider">
                    Titular: {method.titular}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-200/20 dark:border-slate-800/80 text-xs">
                {isIBAN && method.iban && (
                  <button
                    onClick={() => handleCopyIBAN(method.iban || '')}
                    className="hover:underline text-[11px] font-bold flex items-center gap-1 opacity-80 hover:opacity-100"
                  >
                    <Copy className="w-3.5 h-3.5 text-[#FF6B00]" />
                    <span>Copiar IBAN</span>
                  </button>
                )}

                {!method.isDefault && (
                  <button
                    onClick={() => handleSetDefault(method.id)}
                    className="hover:underline text-[11px] font-bold text-[#FF6B00]"
                  >
                    Tornar Principal
                  </button>
                )}

                <button
                  onClick={() => handleRemoveMethod(method.id)}
                  className="p-2 rounded-xl text-red-500 hover:bg-red-500/10 transition-colors ml-auto"
                  title="Remover este método"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

            </div>
          );
        })}
      </div>

      {/* Add New Payment Method Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1E293B] rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-lg w-full p-6 space-y-6 animate-in fade-in duration-200">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-[#FF6B00]/10 text-[#FF6B00]">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-lg text-slate-900 dark:text-white">
                    Adicionar Método de Pagamento
                  </h3>
                  <p className="text-xs text-slate-500">
                    Guarde para pagamento instantâneo no checkout da ZUNGA
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowAddModal(false)}
                className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Type Selector Tabs */}
            <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 dark:bg-slate-900 rounded-2xl">
              <button
                type="button"
                onClick={() => setSelectedType('MULTICAIXA_EXPRESS')}
                className={`p-3 rounded-xl text-xs font-bold flex flex-col items-center gap-1 transition-all ${
                  selectedType === 'MULTICAIXA_EXPRESS'
                    ? 'bg-white dark:bg-[#1E293B] text-[#FF6B00] shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Smartphone className="w-4 h-4" />
                <span>MC Express</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedType('IBAN')}
                className={`p-3 rounded-xl text-xs font-bold flex flex-col items-center gap-1 transition-all ${
                  selectedType === 'IBAN'
                    ? 'bg-white dark:bg-[#1E293B] text-[#FF6B00] shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>Conta IBAN</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedType('CARTAO')}
                className={`p-3 rounded-xl text-xs font-bold flex flex-col items-center gap-1 transition-all ${
                  selectedType === 'CARTAO'
                    ? 'bg-white dark:bg-[#1E293B] text-[#FF6B00] shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <CreditCard className="w-4 h-4" />
                <span>Cartão</span>
              </button>
            </div>

            {/* Form Fields */}
            <form onSubmit={handleAddPaymentSubmit} className="space-y-4">
              
              {selectedType === 'MULTICAIXA_EXPRESS' && (
                <div className="space-y-3">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    Número de Telefone Express em Angola
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                      +244
                    </span>
                    <input
                      type="tel"
                      placeholder="923 000 000"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full pl-14 pr-4 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono font-bold text-slate-900 dark:text-white focus:outline-none focus:border-[#FF6B00]"
                      required
                    />
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Ao confirmar a compra, receberá a notificação de pagamento no seu telemóvel na app Multicaixa Express.
                  </p>
                </div>
              )}

              {selectedType === 'IBAN' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Banco
                    </label>
                    <select
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF6B00]"
                    >
                      <option value="BAI">Banco Angolano de Investimentos (BAI)</option>
                      <option value="BFA">Banco de Fomento Angola (BFA)</option>
                      <option value="BIC">Banco BIC Angola</option>
                      <option value="BCA">Banco Comercial Angolano (BCA)</option>
                      <option value="SOL">Banco SOL</option>
                      <option value="MILLENNIUM_ATLANTICO">Banco Millennium Atlântico</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      IBAN Angolano (AO06...)
                    </label>
                    <input
                      type="text"
                      placeholder="AO06.0040.0000.1234.5678.1014.5"
                      value={ibanInput}
                      onChange={(e) => setIbanInput(e.target.value)}
                      className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono text-slate-900 dark:text-white focus:outline-none focus:border-[#FF6B00]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Nome do Titular da Conta
                    </label>
                    <input
                      type="text"
                      placeholder="Nome conforme consta no Banco"
                      value={accountHolder}
                      onChange={(e) => setAccountHolder(e.target.value)}
                      className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-[#FF6B00]"
                      required
                    />
                  </div>
                </div>
              )}

              {selectedType === 'CARTAO' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Número do Cartão
                    </label>
                    <input
                      type="text"
                      placeholder="4000 1234 5678 9010"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono text-slate-900 dark:text-white focus:outline-none focus:border-[#FF6B00]"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Validade (MM/AA)
                      </label>
                      <input
                        type="text"
                        placeholder="08/28"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono text-slate-900 dark:text-white focus:outline-none focus:border-[#FF6B00]"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Código CVC/CVV
                      </label>
                      <input
                        type="password"
                        maxLength={4}
                        placeholder="123"
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value)}
                        className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono text-slate-900 dark:text-white focus:outline-none focus:border-[#FF6B00]"
                        required
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Set as Default Checkbox */}
              <label className="flex items-center gap-2 pt-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={setAsDefault}
                  onChange={(e) => setSetAsDefault(e.target.checked)}
                  className="w-4 h-4 accent-[#FF6B00] rounded"
                />
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Definir como método de pagamento principal no checkout
                </span>
              </label>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#FF6B00] hover:bg-[#e05e00] text-white shadow-md shadow-[#FF6B00]/20 flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Guardar Método</span>
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
