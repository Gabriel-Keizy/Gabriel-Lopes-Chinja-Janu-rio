import React, { useState } from 'react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { addToast } from '../common/Toast';
import { 
  X, 
  CheckCircle2, 
  ShieldCheck, 
  Truck, 
  CreditCard, 
  Building, 
  Smartphone, 
  MapPin, 
  Store, 
  ArrowRight,
  ShoppingBag,
  Sparkles
} from 'lucide-react';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (path: string) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ isOpen, onClose, onNavigate }) => {
  const { user } = useAuth();
  const { 
    cartItems, 
    subtotal, 
    discountAmount, 
    shippingCost, 
    grandTotal, 
    shipping, 
    clearCart,
    appliedCoupon
  } = useCart();

  const [paymentMethod, setPaymentMethod] = useState<'mcx' | 'transfer' | 'tpa' | 'zungapay'>('mcx');
  const [phoneMcx, setPhoneMcx] = useState('923 000 000');
  const [province, setProvince] = useState(shipping.province || 'Luanda');
  const [municipality, setMunicipality] = useState(shipping.municipality || 'Luanda');
  const [neighborhood, setNeighborhood] = useState(shipping.neighborhood || 'Maianga');
  const [addressDetails, setAddressDetails] = useState('Rua Major Kanhangulo, Prédio 12, 3º Andar');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [orderId, setOrderId] = useState<string>('');

  if (!isOpen) return null;

  const selectedItems = cartItems.filter(i => i.selected);

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedItems.length === 0) {
      addToast('error', 'Carrinho Vazio', 'Seleccione pelo menos um artigo para finalizar a compra.');
      return;
    }

    setIsProcessing(true);

    setTimeout(() => {
      const generatedOrderId = `ZNG-${Math.floor(100000 + Math.random() * 900000)}`;
      setOrderId(generatedOrderId);
      setIsProcessing(false);
      setIsSuccess(true);
      clearCart();
      addToast('success', 'Pedido Confirmado!', `Sua encomenda ${generatedOrderId} foi registada com sucesso.`);
    }, 2000);
  };

  const handleFinish = () => {
    setIsSuccess(false);
    onClose();
    if (user) {
      onNavigate('/dashboard-cliente');
    } else {
      onNavigate('/');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#1E293B] rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-2xl max-w-2xl w-full overflow-hidden relative my-8">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FF6B00] text-white flex items-center justify-center shadow-md">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                Finalizar Compra na ZUNGA
              </h3>
              <p className="text-xs text-slate-500">
                {selectedItems.length} artigo{selectedItems.length > 1 ? 's' : ''} seleccionado{selectedItems.length > 1 ? 's' : ''}
              </p>
            </div>
          </div>

          {!isProcessing && !isSuccess && (
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Success View */}
        {isSuccess ? (
          <div className="p-8 text-center space-y-6">
            <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-950 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-xl">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <h4 className="text-2xl font-black text-slate-900 dark:text-white">
                Encomenda {orderId} Confirmada!
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
                Obrigado por comprar na ZUNGA. Notificámos os vendedores responsáveis e o envio será preparado para <span className="font-bold">{province}, {municipality}</span>.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 max-w-sm mx-auto text-xs text-left space-y-1.5">
              <div className="flex justify-between font-bold text-slate-900 dark:text-white">
                <span>Total Pago:</span>
                <span className="text-[#FF6B00]">{grandTotal.toLocaleString('pt-AO')} Kz</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Método de Pagamento:</span>
                <span className="uppercase font-semibold">{paymentMethod}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Prazo Estimado de Entrega:</span>
                <span>{shipping.estimatedDays}</span>
              </div>
            </div>

            <button
              onClick={handleFinish}
              className="px-8 py-3.5 rounded-2xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-xs shadow-lg shadow-[#FF6B00]/25 transition-all"
            >
              Ver as Minhas Encomendas
            </button>
          </div>
        ) : (
          /* Checkout Form */
          <form onSubmit={handleConfirmOrder} className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
            
            {/* Delivery Address Section */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#FF6B00]" />
                <span>1. Endereço de Entrega (Angola)</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Província
                  </label>
                  <input
                    type="text"
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white font-medium"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Município
                  </label>
                  <input
                    type="text"
                    value={municipality}
                    onChange={(e) => setMunicipality(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white font-medium"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Bairro / Zona
                  </label>
                  <input
                    type="text"
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white font-medium"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Detalhes do Endereço / Ponto de Referência
                </label>
                <input
                  type="text"
                  value={addressDetails}
                  onChange={(e) => setAddressDetails(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white font-medium"
                  required
                />
              </div>
            </div>

            {/* Payment Method Section */}
            <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-[#FF6B00]" />
                <span>2. Forma de Pagamento</span>
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('mcx')}
                  className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                    paymentMethod === 'mcx'
                      ? 'border-[#FF6B00] bg-orange-50/50 dark:bg-orange-950/20 text-[#FF6B00] font-bold shadow-md'
                      : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                  }`}
                >
                  <Smartphone className="w-5 h-5 mb-2" />
                  <span className="text-xs">Multicaixa Express</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('transfer')}
                  className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                    paymentMethod === 'transfer'
                      ? 'border-[#FF6B00] bg-orange-50/50 dark:bg-orange-950/20 text-[#FF6B00] font-bold shadow-md'
                      : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                  }`}
                >
                  <Building className="w-5 h-5 mb-2" />
                  <span className="text-xs">Transferência IBAN</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('tpa')}
                  className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                    paymentMethod === 'tpa'
                      ? 'border-[#FF6B00] bg-orange-50/50 dark:bg-orange-950/20 text-[#FF6B00] font-bold shadow-md'
                      : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                  }`}
                >
                  <CreditCard className="w-5 h-5 mb-2" />
                  <span className="text-xs">TPA na Entrega</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('zungapay')}
                  className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                    paymentMethod === 'zungapay'
                      ? 'border-[#FF6B00] bg-orange-50/50 dark:bg-orange-950/20 text-[#FF6B00] font-bold shadow-md'
                      : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                  }`}
                >
                  <Sparkles className="w-5 h-5 mb-2 text-[#FF6B00]" />
                  <span className="text-xs">ZUNGA Pay Wallet</span>
                </button>
              </div>

              {paymentMethod === 'mcx' && (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-2">
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                    Número de Telefone associado ao Multicaixa Express
                  </label>
                  <input
                    type="text"
                    value={phoneMcx}
                    onChange={(e) => setPhoneMcx(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold"
                  />
                  <p className="text-[10px] text-slate-500">
                    Irá receber uma notificação no seu telemóvel para autorizar a operação de {grandTotal.toLocaleString('pt-AO')} Kz.
                  </p>
                </div>
              )}
            </div>

            {/* Total Summary */}
            <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                <span>Subtotal ({selectedItems.length} itens):</span>
                <span className="font-bold text-slate-900 dark:text-white">{subtotal.toLocaleString('pt-AO')} Kz</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-xs text-emerald-600 dark:text-emerald-400">
                  <span>Desconto ({appliedCoupon?.code}):</span>
                  <span className="font-bold">-{discountAmount.toLocaleString('pt-AO')} Kz</span>
                </div>
              )}
              <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                <span>Taxa de Entrega ({province}):</span>
                <span className="font-bold">{shippingCost === 0 ? 'Grátis' : `${shippingCost.toLocaleString('pt-AO')} Kz`}</span>
              </div>
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between text-base font-black text-slate-900 dark:text-white">
                <span>Total a Pagar:</span>
                <span className="text-[#FF6B00] text-xl">{grandTotal.toLocaleString('pt-AO')} Kz</span>
              </div>
            </div>

            {/* Confirm Submit */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isProcessing}
                className="w-full py-4 rounded-2xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-sm shadow-xl shadow-[#FF6B00]/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isProcessing ? (
                  <span className="animate-pulse">Processando Encomenda...</span>
                ) : (
                  <>
                    <ShieldCheck className="w-5 h-5" />
                    <span>Confirmar Encomenda ({grandTotal.toLocaleString('pt-AO')} Kz)</span>
                  </>
                )}
              </button>
            </div>

          </form>
        )}
      </div>
    </div>
  );
};
