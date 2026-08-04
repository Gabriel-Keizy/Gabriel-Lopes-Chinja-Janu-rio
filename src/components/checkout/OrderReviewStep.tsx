import React from 'react';
import { StoreCartGroup, AppliedCoupon } from '../../context/CartContext';
import { Address, DeliveryMethodType, PaymentMethodType } from '../../types/checkout';
import { 
  Store, 
  MapPin, 
  Truck, 
  CreditCard, 
  CheckCircle2, 
  AlertCircle, 
  ShieldCheck, 
  Tag, 
  Package, 
  FileText 
} from 'lucide-react';

interface OrderReviewStepProps {
  groupedByStore: StoreCartGroup[];
  selectedAddress: Address | null;
  deliveryMethod: DeliveryMethodType;
  paymentMethod: PaymentMethodType;
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  grandTotal: number;
  appliedCoupon: AppliedCoupon | null;
  phoneMcx: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  acceptTerms: boolean;
  setAcceptTerms: (val: boolean) => void;
}

export const OrderReviewStep: React.FC<OrderReviewStepProps> = ({
  groupedByStore,
  selectedAddress,
  deliveryMethod,
  paymentMethod,
  subtotal,
  discountAmount,
  shippingCost,
  grandTotal,
  appliedCoupon,
  phoneMcx,
  customerName,
  customerPhone,
  customerEmail,
  acceptTerms,
  setAcceptTerms,
}) => {
  const getDeliveryTitle = (m: DeliveryMethodType) => {
    switch (m) {
      case 'pickup':
        return 'Levantamento na Loja / Ponto Autorizado (Grátis)';
      case 'local_express':
        return 'Entrega Express Domiciliária ZUNGA Direct';
      case 'national_courier':
        return 'Transportadora Nacional Partner ZUNGA';
    }
  };

  const getPaymentTitle = (p: PaymentMethodType) => {
    switch (p) {
      case 'mcx':
        return `Multicaixa Express (${phoneMcx || customerPhone})`;
      case 'pay_on_delivery':
        return 'Pagamento na Entrega (TPA / Dinheiro)';
      case 'bank_transfer':
        return 'Transferência Bancária / Depósito (IBAN BAI/BFA)';
      case 'zungapay':
        return 'ZUNGA Pay Wallet';
      default:
        return 'Outro Método';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Step Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <FileText className="w-4 h-4 text-[#FF6B00]" />
          <span>Revisão Final do Pedido</span>
        </h3>
        <span className="text-xs text-slate-500 font-medium">
          Confira todos os dados antes de fechar a encomenda
        </span>
      </div>

      {/* Overview Cards Grid: Recipient + Delivery + Payment */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Recipient & Address */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-[#FF6B00]" />
            <span>Destinatário e Morada</span>
          </div>
          <div className="font-bold text-slate-900 dark:text-white">
            {selectedAddress ? selectedAddress.recipientName : customerName}
          </div>
          <div className="text-slate-600 dark:text-slate-400">
            {selectedAddress ? (
              <>
                <p>{selectedAddress.street}, {selectedAddress.neighborhood}</p>
                <p>{selectedAddress.municipality}, <strong className="text-[#FF6B00]">{selectedAddress.province}</strong></p>
                <p className="text-[10px] text-slate-400 pt-0.5">Tel: {selectedAddress.phone}</p>
              </>
            ) : (
              <p className="text-amber-600">Por favor seleccione uma morada de entrega</p>
            )}
          </div>
        </div>

        {/* Delivery Method */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
            <Truck className="w-3.5 h-3.5 text-[#FF6B00]" />
            <span>Método de Envio</span>
          </div>
          <div className="font-bold text-slate-900 dark:text-white">
            {getDeliveryTitle(deliveryMethod)}
          </div>
          <div className="text-slate-500 text-[11px]">
            Prazo Estimado: <strong className="text-slate-800 dark:text-slate-200">1 - 3 Dias Úteis</strong>
          </div>
        </div>

        {/* Payment Method */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
            <CreditCard className="w-3.5 h-3.5 text-[#FF6B00]" />
            <span>Forma de Pagamento</span>
          </div>
          <div className="font-bold text-slate-900 dark:text-white">
            {getPaymentTitle(paymentMethod)}
          </div>
          <div className="text-emerald-600 dark:text-emerald-400 text-[11px] font-bold flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Garantia de Devolução ZUNGA Protect</span>
          </div>
        </div>

      </div>

      {/* Multi-Vendor Items Breakout */}
      <div className="space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <Package className="w-4 h-4 text-[#FF6B00]" />
          <span>Artigos por Loja ({groupedByStore.length} Vendedor{groupedByStore.length > 1 ? 'es' : ''})</span>
        </h4>

        {groupedByStore.map((group) => (
          <div
            key={group.storeId}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900"
          >
            {/* Store Header */}
            <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Store className="w-4 h-4 text-[#FF6B00]" />
                <span className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                  Vendedor: {group.storeName}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 text-[10px] font-bold">
                  Verificado
                </span>
              </div>

              <div className="text-xs font-bold text-[#FF6B00]">
                Subtotal da Loja: {group.subtotal.toLocaleString('pt-AO')} Kz
              </div>
            </div>

            {/* Store Items List */}
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80 p-4 space-y-3">
              {group.items.filter(i => i.selected).map((item) => {
                const price = item.product.preco_promocional || item.product.preco;
                const itemTotal = price * item.quantity;
                const stock = item.product.estoque !== undefined ? item.product.estoque : item.product.stock;

                return (
                  <div key={item.id} className="pt-3 first:pt-0 flex items-center justify-between gap-4 text-xs">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.product.imagem_principal}
                        alt={item.product.nome}
                        className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-slate-800 flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 dark:text-white truncate">
                          {item.product.nome}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          Quantidade: <strong className="text-slate-800 dark:text-slate-200">{item.quantity}</strong> | Preço un: {price.toLocaleString('pt-AO')} Kz
                        </div>
                        <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Em Stock ({stock} unidades)
                        </div>
                      </div>
                    </div>

                    <div className="text-right font-black text-slate-900 dark:text-white">
                      {itemTotal.toLocaleString('pt-AO')} Kz
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Terms & Return Policy Checkbox */}
      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
        <div className="flex items-start gap-3">
          <input
            type="checkbox"
            id="acceptTermsCheck"
            checked={acceptTerms}
            onChange={(e) => setAcceptTerms(e.target.checked)}
            className="mt-0.5 w-4 h-4 rounded text-[#FF6B00] focus:ring-[#FF6B00]"
          />
          <label htmlFor="acceptTermsCheck" className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed cursor-pointer">
            Concordo com os <strong className="text-[#FF6B00]">Termos de Compra</strong>, a <strong className="text-[#FF6B00]">Política de Reembolso e Devolução de 14 Dias</strong> e confirmo que os dados de envio fornecidos estão correctos.
          </label>
        </div>
      </div>

    </div>
  );
};
