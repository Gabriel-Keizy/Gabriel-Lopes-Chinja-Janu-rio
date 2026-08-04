import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useOrders } from '../context/OrderContext';
import { Breadcrumbs } from '../components/navigation/Breadcrumbs';
import { SEOMetaTags } from '../components/common/SEOMetaTags';
import { addToast } from '../components/common/Toast';
import { AddressManager } from '../components/checkout/AddressManager';
import { DeliveryMethodSelector } from '../components/checkout/DeliveryMethodSelector';
import { PaymentMethodSelector } from '../components/checkout/PaymentMethodSelector';
import { OrderReviewStep } from '../components/checkout/OrderReviewStep';
import { OrderSuccessView } from '../components/checkout/OrderSuccessView';
import { 
  Address, 
  DeliveryMethodType, 
  PaymentMethodType, 
  OrderRecord, 
  OrderStatus, 
  StoreOrderGroup, 
  ANGOLA_PROVINCES,
  AngolaProvince 
} from '../types/checkout';

import { 
  ShoppingBag, 
  User, 
  MapPin, 
  Truck, 
  CreditCard, 
  CheckCircle2, 
  ShieldCheck, 
  ArrowRight, 
  ArrowLeft, 
  Lock, 
  Sparkles,
  AlertCircle,
  ChevronRight
} from 'lucide-react';

interface CheckoutPageProps {
  onNavigate: (path: string) => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const { createOrderFromCheckout } = useOrders();
  const { 
    cartItems, 
    groupedByStore, 
    subtotal, 
    discountAmount, 
    shippingCost: cartShippingCost, 
    appliedCoupon, 
    clearCart 
  } = useCart();

  // Selected Step State (1: Identification, 2: Address, 3: Delivery, 4: Payment, 5: Review, 6: Success)
  const [currentStep, setCurrentStep] = useState<number>(user ? 2 : 1);

  // Step 1: Identification State
  const [customerName, setCustomerName] = useState(user?.nome || 'Manuel António');
  const [customerEmail, setCustomerEmail] = useState(user?.email || 'manuel.antonio@exemplo.co.ao');
  const [customerPhone, setCustomerPhone] = useState('923 456 789');
  const [createAccountAfterCheckout, setCreateAccountAfterCheckout] = useState(true);

  // Step 2: Address State (Pre-populated Angola addresses)
  const [addresses, setAddresses] = useState<Address[]>([
    {
      id: 'addr-1',
      recipientName: user?.nome || 'Manuel António',
      phone: '923 456 789',
      province: 'Luanda',
      municipality: 'Talatona',
      neighborhood: 'Via S8',
      street: 'Condomínio Rosa Lda, Casa 14B',
      referencePoint: 'Próximo ao Belas Shopping',
      isDefault: true,
    },
    {
      id: 'addr-2',
      recipientName: user?.nome || 'Manuel António',
      phone: '923 456 789',
      province: 'Benguela',
      municipality: 'Benguela',
      neighborhood: 'Bairro da Graça',
      street: 'Rua Silva Porto, Nº 42',
      referencePoint: 'Frente ao Banco BFA',
      isDefault: false,
    },
  ]);

  const [selectedAddress, setSelectedAddress] = useState<Address | null>(addresses[0]);

  // Step 3: Delivery Method State
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethodType>('local_express');

  // Calculate dynamic delivery fee based on method and province
  const calculateDeliveryFee = (): number => {
    if (deliveryMethod === 'pickup') return 0;
    const isLuanda = selectedAddress?.province === 'Luanda';
    if (deliveryMethod === 'local_express') {
      return isLuanda ? 1500 : 3500;
    }
    // national_courier
    return isLuanda ? 2500 : 5000;
  };

  const currentDeliveryFee = calculateDeliveryFee();

  // Step 4: Payment Method State
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('mcx');
  const [phoneMcx, setPhoneMcx] = useState('923 456 789');
  const [paymentProofName, setPaymentProofName] = useState<string>('');

  // Step 5: Terms Acceptance
  const [acceptTerms, setAcceptTerms] = useState<boolean>(true);

  // Processing & Final Order State
  const [isSubmittingOrder, setIsSubmittingOrder] = useState<boolean>(false);
  const [completedOrder, setCompletedOrder] = useState<OrderRecord | null>(null);

  // Auto update customer info if auth state changes
  useEffect(() => {
    if (user) {
      setCustomerName(user.nome);
      setCustomerEmail(user.email);
    }
  }, [user]);

  const selectedCartItems = cartItems.filter((i) => i.selected);
  const grandTotal = Math.max(0, subtotal - discountAmount + currentDeliveryFee);

  // Step Handlers
  const handleSaveAddress = (newAddr: Address) => {
    setAddresses((prev) => {
      const exists = prev.some((a) => a.id === newAddr.id);
      if (exists) {
        return prev.map((a) => (a.id === newAddr.id ? newAddr : a));
      }
      return [...prev, newAddr];
    });
    setSelectedAddress(newAddr);
    addToast('success', 'Morada Guardada', 'Morada actualizada com sucesso.');
  };

  const handleDeleteAddress = (addressId: string) => {
    setAddresses((prev) => prev.filter((a) => a.id !== addressId));
    if (selectedAddress?.id === addressId) {
      const remaining = addresses.filter((a) => a.id !== addressId);
      setSelectedAddress(remaining[0] || null);
    }
  };

  // Step Validation & Progression
  const handleNextStep = () => {
    if (currentStep === 1) {
      if (!customerName || !customerEmail || !customerPhone) {
        addToast('error', 'Campos Incompletos', 'Por favor preencha o seu nome, email e telefone.');
        return;
      }
      setCurrentStep(2);
    } else if (currentStep === 2) {
      if (!selectedAddress) {
        addToast('error', 'Selecione a Morada', 'Por favor seleccione ou adicione uma morada de entrega.');
        return;
      }
      setCurrentStep(3);
    } else if (currentStep === 3) {
      setCurrentStep(4);
    } else if (currentStep === 4) {
      if (paymentMethod === 'mcx' && !phoneMcx) {
        addToast('error', 'Multicaixa Express', 'Insira o número de telemóvel associado ao Multicaixa Express.');
        return;
      }
      setCurrentStep(5);
    }
  };

  const handlePreviousStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Submit Order Final Execution
  const handleFinalSubmitOrder = () => {
    if (!acceptTerms) {
      addToast('warning', 'Aceitação Requerida', 'Por favor aceite os termos de compra e política de reembolso.');
      return;
    }

    if (!selectedAddress) {
      addToast('error', 'Morada Inválida', 'Seleccione uma morada de entrega válida.');
      return;
    }

    setIsSubmittingOrder(true);

    setTimeout(() => {
      const orderNumber = `ZNG-2026-${Math.floor(100000 + Math.random() * 900000)}`;

      // Create multi-vendor store order groups
      const orderLojas: StoreOrderGroup[] = groupedByStore.map((g) => ({
        store_id: g.storeId,
        store_name: g.storeName,
        store_province: g.province,
        items: g.items
          .filter((i) => i.selected)
          .map((i) => {
            const price = i.product.preco_promocional || i.product.preco;
            return {
              id: `item-${Date.now()}-${Math.random()}`,
              order_id: orderNumber,
              product_id: i.product.id,
              product_name: i.product.nome,
              product_image: i.product.imagem_principal,
              store_id: g.storeId,
              store_name: g.storeName,
              quantidade: i.quantity,
              preco: price,
              subtotal: price * i.quantity,
            };
          }),
        subtotal: g.subtotal,
        delivery_fee: currentDeliveryFee / groupedByStore.length,
        estimated_delivery: '1 - 3 Dias Úteis',
      }));

      const newOrder: OrderRecord = {
        id: `ord-${Date.now()}`,
        numero_pedido: orderNumber,
        cliente_id: user?.id,
        cliente_nome: customerName,
        cliente_email: customerEmail,
        cliente_telefone: customerPhone,
        criar_conta_pos_compra: createAccountAfterCheckout,
        morada: selectedAddress,
        metodo_entrega: deliveryMethod,
        metodo_pagamento: paymentMethod,
        dados_pagamento: {
          telefone_mcx: phoneMcx,
          comprovativo_nome: paymentProofName,
        },
        subtotal,
        desconto: discountAmount,
        entrega: currentDeliveryFee,
        total: grandTotal,
        estado: 'CONFIRMADO',
        lojas: orderLojas,
        data_criacao: new Date().toLocaleDateString('pt-AO', {
          day: '2-digit',
          month: 'long',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        data_actualizacao: new Date().toLocaleDateString('pt-AO'),
      };

      setCompletedOrder(newOrder);
      createOrderFromCheckout(newOrder);
      setIsSubmittingOrder(false);
      setCurrentStep(6);
      clearCart();
      addToast(
        'success',
        'Pedido Realizado com Sucesso!',
        `Encomenda ${orderNumber} criada com sucesso na ZUNGA.`
      );
    }, 2200);
  };

  const stepsList = [
    { number: 1, label: 'Identificação' },
    { number: 2, label: 'Morada de Entrega' },
    { number: 3, label: 'Método de Envio' },
    { number: 4, label: 'Pagamento' },
    { number: 5, label: 'Revisão do Pedido' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SEOMetaTags
        title="Finalizar Compra - ZUNGA | Comprar. Vender. Crescer."
        description="Checkout seguro, rápido e optimizado para compras em Angola. Multicaixa Express, Transferência Bancária IBAN e Entrega Express."
      />

      <Breadcrumbs
        items={[
          { label: 'Carrinho de Compras', path: '/carrinho' },
          { label: 'Finalizar Compra' },
        ]}
        onNavigate={onNavigate}
      />

      {/* Main Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#FF6B00] text-white flex items-center justify-center shadow-lg shadow-[#FF6B00]/25">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                <span>Finalizar Compra</span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 text-xs font-bold flex items-center gap-1">
                  <Lock className="w-3 h-3" /> SSL 256-Bit
                </span>
              </h1>
              <p className="text-xs text-slate-500">
                Checkout seguro em poucas etapas para todo o território de Angola
              </p>
            </div>
          </div>
        </div>

        {currentStep < 6 && (
          <button
            onClick={() => onNavigate('/carrinho')}
            className="text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-[#FF6B00] flex items-center gap-1.5 self-start sm:self-auto"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao Carrinho</span>
          </button>
        )}
      </div>

      {/* Success View Screen (Step 6) */}
      {currentStep === 6 && completedOrder ? (
        <OrderSuccessView order={completedOrder} onNavigate={onNavigate} />
      ) : (
        /* Active Checkout Stepper Layout */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column (8 cols): Interactive Stepper */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Step Progress Stepper Bar */}
            <div className="bg-white dark:bg-[#1E293B] p-4 sm:p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-md">
              <div className="flex items-center justify-between gap-1 overflow-x-auto pb-2 sm:pb-0 scrollbar-none">
                {stepsList.map((st) => {
                  const isCompleted = currentStep > st.number;
                  const isActive = currentStep === st.number;

                  return (
                    <div
                      key={st.number}
                      onClick={() => {
                        if (st.number < currentStep) setCurrentStep(st.number);
                      }}
                      className={`flex items-center gap-2 cursor-pointer flex-shrink-0 transition-opacity ${
                        isActive ? 'opacity-100' : isCompleted ? 'opacity-90' : 'opacity-40'
                      }`}
                    >
                      <div
                        className={`w-7 h-7 rounded-xl flex items-center justify-center font-black text-xs transition-colors ${
                          isCompleted
                            ? 'bg-emerald-500 text-white'
                            : isActive
                            ? 'bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/25'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                        }`}
                      >
                        {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : st.number}
                      </div>

                      <span
                        className={`text-xs font-bold whitespace-nowrap hidden sm:inline ${
                          isActive
                            ? 'text-slate-900 dark:text-white'
                            : isCompleted
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-400'
                        }`}
                      >
                        {st.label}
                      </span>

                      {st.number < stepsList.length && (
                        <ChevronRight className="w-4 h-4 text-slate-300 dark:text-slate-700 hidden sm:block ml-1" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Accordion / Step Content Card */}
            <div className="bg-white dark:bg-[#1E293B] rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xl space-y-6">
              
              {/* STEP 1: Identification */}
              {currentStep === 1 && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
                    <User className="w-5 h-5 text-[#FF6B00]" />
                    <div>
                      <h3 className="text-base font-black text-slate-900 dark:text-white">
                        Passo 1: Identificação do Cliente
                      </h3>
                      <p className="text-xs text-slate-500">
                        {user ? 'Utilizador Autenticado na ZUNGA' : 'Preencha os seus dados de contacto'}
                      </p>
                    </div>
                  </div>

                  {user ? (
                    <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between">
                      <div className="space-y-1">
                        <div className="text-xs font-black text-emerald-900 dark:text-emerald-200">
                          Sessão Iniciada como {user.nome}
                        </div>
                        <div className="text-xs text-emerald-700 dark:text-emerald-400">
                          {user.email} | Contacto verificado
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-emerald-200 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-100 text-xs font-bold">
                        Conta Activa
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                            Nome Completo *
                          </label>
                          <input
                            type="text"
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            placeholder="Ex: Manuel António"
                            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                            Endereço de E-mail *
                          </label>
                          <input
                            type="email"
                            value={customerEmail}
                            onChange={(e) => setCustomerEmail(e.target.value)}
                            placeholder="Ex: manuel@exemplo.co.ao"
                            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                          Telefone de Contacto (Angola) *
                        </label>
                        <input
                          type="tel"
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder="Ex: 923 000 000"
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                          required
                        />
                      </div>

                      <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-3">
                        <input
                          type="checkbox"
                          id="createAccount"
                          checked={createAccountAfterCheckout}
                          onChange={(e) => setCreateAccountAfterCheckout(e.target.checked)}
                          className="w-4 h-4 rounded text-[#FF6B00] focus:ring-[#FF6B00]"
                        />
                        <label htmlFor="createAccount" className="text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                          Criar conta ZUNGA automaticamente após finalizar esta compra
                        </label>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={handleNextStep}
                    className="w-full py-4 rounded-2xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-xs shadow-lg shadow-[#FF6B00]/25 transition-all flex items-center justify-center gap-2"
                  >
                    <span>Continuar para Morada de Entrega</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* STEP 2: Address Selection */}
              {currentStep === 2 && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
                    <MapPin className="w-5 h-5 text-[#FF6B00]" />
                    <div>
                      <h3 className="text-base font-black text-slate-900 dark:text-white">
                        Passo 2: Morada de Entrega em Angola
                      </h3>
                      <p className="text-xs text-slate-500">
                        Selecione a morada para cálculo da taxa de envio
                      </p>
                    </div>
                  </div>

                  <AddressManager
                    addresses={addresses}
                    selectedAddressId={selectedAddress?.id || null}
                    onSelectAddress={(addr) => setSelectedAddress(addr)}
                    onSaveAddress={handleSaveAddress}
                    onDeleteAddress={handleDeleteAddress}
                  />

                  <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                    <button
                      onClick={handlePreviousStep}
                      className="px-5 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 font-bold text-xs text-slate-700 dark:text-slate-300"
                    >
                      Anterior
                    </button>

                    <button
                      onClick={handleNextStep}
                      disabled={!selectedAddress}
                      className="px-8 py-3.5 rounded-2xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-xs shadow-lg shadow-[#FF6B00]/25 transition-all flex items-center gap-2 disabled:opacity-50"
                    >
                      <span>Continuar para Método de Envio</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: Delivery Method */}
              {currentStep === 3 && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
                    <Truck className="w-5 h-5 text-[#FF6B00]" />
                    <div>
                      <h3 className="text-base font-black text-slate-900 dark:text-white">
                        Passo 3: Método de Entrega
                      </h3>
                      <p className="text-xs text-slate-500">
                        Escolha entre entrega rápida ao domicílio ou levantamento na loja
                      </p>
                    </div>
                  </div>

                  <DeliveryMethodSelector
                    selectedMethod={deliveryMethod}
                    onSelectMethod={(m) => setDeliveryMethod(m)}
                    province={selectedAddress?.province || 'Luanda'}
                    itemCount={selectedCartItems.length}
                  />

                  <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                    <button
                      onClick={handlePreviousStep}
                      className="px-5 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 font-bold text-xs text-slate-700 dark:text-slate-300"
                    >
                      Anterior
                    </button>

                    <button
                      onClick={handleNextStep}
                      className="px-8 py-3.5 rounded-2xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-xs shadow-lg shadow-[#FF6B00]/25 transition-all flex items-center gap-2"
                    >
                      <span>Continuar para Pagamento</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 4: Payment Method */}
              {currentStep === 4 && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
                    <CreditCard className="w-5 h-5 text-[#FF6B00]" />
                    <div>
                      <h3 className="text-base font-black text-slate-900 dark:text-white">
                        Passo 4: Método de Pagamento
                      </h3>
                      <p className="text-xs text-slate-500">
                        Escolha a sua forma de pagamento segura preferida
                      </p>
                    </div>
                  </div>

                  <PaymentMethodSelector
                    selectedMethod={paymentMethod}
                    onSelectMethod={(p) => setPaymentMethod(p)}
                    phoneMcx={phoneMcx}
                    setPhoneMcx={setPhoneMcx}
                    paymentProofName={paymentProofName}
                    onUploadProof={(name) => setPaymentProofName(name)}
                    grandTotal={grandTotal}
                  />

                  <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                    <button
                      onClick={handlePreviousStep}
                      className="px-5 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 font-bold text-xs text-slate-700 dark:text-slate-300"
                    >
                      Anterior
                    </button>

                    <button
                      onClick={handleNextStep}
                      className="px-8 py-3.5 rounded-2xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-xs shadow-lg shadow-[#FF6B00]/25 transition-all flex items-center gap-2"
                    >
                      <span>Revisar Encomenda</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 5: Order Review & Final Validation */}
              {currentStep === 5 && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  <OrderReviewStep
                    groupedByStore={groupedByStore}
                    selectedAddress={selectedAddress}
                    deliveryMethod={deliveryMethod}
                    paymentMethod={paymentMethod}
                    subtotal={subtotal}
                    discountAmount={discountAmount}
                    shippingCost={currentDeliveryFee}
                    grandTotal={grandTotal}
                    appliedCoupon={appliedCoupon}
                    phoneMcx={phoneMcx}
                    customerName={customerName}
                    customerPhone={customerPhone}
                    customerEmail={customerEmail}
                    acceptTerms={acceptTerms}
                    setAcceptTerms={setAcceptTerms}
                  />

                  <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                    <button
                      onClick={handlePreviousStep}
                      className="px-5 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 font-bold text-xs text-slate-700 dark:text-slate-300"
                    >
                      Anterior
                    </button>

                    <button
                      onClick={handleFinalSubmitOrder}
                      disabled={isSubmittingOrder || !acceptTerms}
                      className="px-8 py-4 rounded-2xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-sm shadow-xl shadow-[#FF6B00]/30 transition-all flex items-center gap-2 disabled:opacity-50"
                    >
                      {isSubmittingOrder ? (
                        <span className="animate-pulse">Criando Encomenda...</span>
                      ) : (
                        <>
                          <ShieldCheck className="w-5 h-5" />
                          <span>Confirmar e Pagar ({grandTotal.toLocaleString('pt-AO')} Kz)</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

            </div>

          </div>

          {/* Right Column (4 cols): Order Financial Summary Sticky */}
          <div className="lg:col-span-4 space-y-6 sticky top-24">
            
            <div className="bg-white dark:bg-[#1E293B] rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xl space-y-5">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  Resumo Financeiro
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedCartItems.length} artigo{selectedCartItems.length > 1 ? 's' : ''} de {groupedByStore.length} loja{groupedByStore.length > 1 ? 's' : ''}
                </p>
              </div>

              {/* Items Mini List */}
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {selectedCartItems.map((item) => {
                  const price = item.product.preco_promocional || item.product.preco;
                  return (
                    <div key={item.id} className="flex items-center justify-between text-xs gap-2">
                      <div className="truncate text-slate-700 dark:text-slate-300 flex-1">
                        <span className="font-bold">{item.quantity}x</span> {item.product.nome}
                      </div>
                      <div className="font-bold text-slate-900 dark:text-white shrink-0">
                        {(price * item.quantity).toLocaleString('pt-AO')} Kz
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Financial Calculations */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Subtotal Artigos:</span>
                  <span className="font-bold text-slate-900 dark:text-white">{subtotal.toLocaleString('pt-AO')} Kz</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold">
                    <span>Desconto ({appliedCoupon?.code}):</span>
                    <span>-{discountAmount.toLocaleString('pt-AO')} Kz</span>
                  </div>
                )}

                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Taxa de Envio ({selectedAddress?.province || 'Luanda'}):</span>
                  <span className="font-bold">
                    {currentDeliveryFee === 0 ? (
                      <span className="text-emerald-600">Grátis</span>
                    ) : (
                      `${currentDeliveryFee.toLocaleString('pt-AO')} Kz`
                    )}
                  </span>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-base font-black">
                  <span className="text-slate-900 dark:text-white">Total a Pagar:</span>
                  <span className="text-2xl text-[#FF6B00]">
                    {grandTotal.toLocaleString('pt-AO')} <span className="text-xs font-bold text-slate-400">Kz</span>
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-orange-50/60 dark:bg-orange-950/20 border border-orange-100 dark:border-orange-900/40 text-[11px] text-slate-600 dark:text-slate-400 space-y-1">
                <div className="font-bold text-[#FF6B00] flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Protecção de Compra ZUNGA</span>
                </div>
                <p>
                  O pagamento só é libertado para o vendedor após a confirmação da entrega do pedido em boas condições.
                </p>
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
};
