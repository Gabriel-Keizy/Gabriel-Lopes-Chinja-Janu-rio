import React, { useState } from 'react';
import { OrderRecord, OrderStatus } from '../../types/checkout';
import { 
  CheckCircle2, 
  Package, 
  Truck, 
  MapPin, 
  CreditCard, 
  Printer, 
  ArrowRight, 
  Clock, 
  ShieldCheck, 
  Mail, 
  MessageSquare, 
  Store,
  Sparkles,
  FileText
} from 'lucide-react';

interface OrderSuccessViewProps {
  order: OrderRecord;
  onNavigate: (path: string) => void;
}

export const OrderSuccessView: React.FC<OrderSuccessViewProps> = ({ order, onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'timeline' | 'receipt'>('timeline');

  const statusSteps: { status: OrderStatus; label: string; desc: string }[] = [
    { status: 'PENDENTE', label: 'Pedido Registado', desc: 'A sua encomenda deu entrada no sistema ZUNGA' },
    { status: 'AGUARDANDO_CONFIRMACAO', label: 'Aguardando Validação', desc: 'Verificando o pagamento ou confirmação do vendedor' },
    { status: 'CONFIRMADO', label: 'Pedido Confirmado', desc: 'O vendedor aceitou e reservou os artigos em stock' },
    { status: 'EM_PREPARACAO', label: 'Em Preparação', desc: 'Os artigos estão a ser embalados para expedição' },
    { status: 'PRONTO_PARA_ENVIO', label: 'Pronto para Envio', desc: 'Pronto no armazém / ponto de recolha do vendedor' },
    { status: 'EM_TRANSITO', label: 'Em Trânsito Express', desc: 'A caminho do seu endereço com o estafeta ZUNGA' },
    { status: 'ENTREGUE', label: 'Entregue com Sucesso', desc: 'Entregue e assinado pelo destinatário' },
  ];

  const currentStatusIndex = statusSteps.findIndex(s => s.status === order.estado);
  const activeIndex = currentStatusIndex >= 0 ? currentStatusIndex : 1; // default to confirmed step for demo

  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-6 animate-in fade-in duration-300">
      
      {/* Top Banner Success */}
      <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-3xl p-8 shadow-2xl relative overflow-hidden text-center space-y-4">
        <div className="absolute -right-10 -bottom-10 opacity-10 pointer-events-none">
          <Sparkles className="w-64 h-64" />
        </div>

        <div className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center mx-auto shadow-inner border border-white/30">
          <CheckCircle2 className="w-12 h-12 text-white stroke-[2.5]" />
        </div>

        <div className="space-y-1">
          <span className="px-3 py-1 rounded-full bg-white/20 text-white font-mono text-xs font-bold tracking-wider uppercase border border-white/30">
            {order.numero_pedido}
          </span>
          <h2 className="text-3xl font-black tracking-tight pt-2">
            Encomenda Confirmada com Sucesso!
          </h2>
          <p className="text-xs text-emerald-100 max-w-md mx-auto leading-relaxed">
            Obrigado por comprar na ZUNGA. Notificámos os vendedores parceiros e já enviámos o e-mail de confirmação para <strong className="text-white">{order.cliente_email}</strong>.
          </p>
        </div>

        {/* Notifications Sent Indicators */}
        <div className="pt-2 flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-emerald-100">
          <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full border border-white/20">
            <Mail className="w-3.5 h-3.5 text-white" />
            <span>Email Enviado</span>
          </span>
          <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full border border-white/20">
            <MessageSquare className="w-3.5 h-3.5 text-white" />
            <span>SMS de Seguimento Activo ({order.cliente_telefone})</span>
          </span>
        </div>
      </div>

      {/* Tabs Row: Tracking Timeline vs Printable Receipt */}
      <div className="bg-white dark:bg-[#1E293B] rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl overflow-hidden">
        
        <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60">
          <button
            onClick={() => setActiveTab('timeline')}
            className={`flex-1 py-4 text-xs font-bold transition-colors flex items-center justify-center gap-2 border-b-2 ${
              activeTab === 'timeline'
                ? 'border-[#FF6B00] text-[#FF6B00] bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Estado & Rastreio em Tempo Real</span>
          </button>

          <button
            onClick={() => setActiveTab('receipt')}
            className={`flex-1 py-4 text-xs font-bold transition-colors flex items-center justify-center gap-2 border-b-2 ${
              activeTab === 'receipt'
                ? 'border-[#FF6B00] text-[#FF6B00] bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Factura Recibo Detalhada</span>
          </button>
        </div>

        {/* Tab 1: Timeline Tracker */}
        {activeTab === 'timeline' && (
          <div className="p-6 sm:p-8 space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  Rastreamento da Encomenda {order.numero_pedido}
                </h3>
                <p className="text-xs text-slate-500">
                  Data do Pedido: {order.data_criacao}
                </p>
              </div>

              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold text-xs uppercase tracking-wider">
                {order.estado}
              </span>
            </div>

            {/* Stepper Visual */}
            <div className="space-y-6 relative before:absolute before:inset-0 before:left-5 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800 before:z-0">
              {statusSteps.map((s, idx) => {
                const isPassed = idx <= activeIndex;
                const isCurrent = idx === activeIndex;

                return (
                  <div key={s.status} className="relative z-10 flex items-start gap-4 pl-1">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shadow-md transition-colors ${
                        isPassed
                          ? 'bg-[#FF6B00] text-white ring-4 ring-orange-100 dark:ring-orange-950'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
                      }`}
                    >
                      {isPassed ? <CheckCircle2 className="w-5 h-5 stroke-[2.5]" /> : idx + 1}
                    </div>

                    <div className="pt-1">
                      <div className={`text-xs font-black ${isCurrent ? 'text-[#FF6B00]' : 'text-slate-900 dark:text-white'}`}>
                        {s.label}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {s.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Seller Delivery Group Detail */}
            <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Lojas Vendedoras Nesta Encomenda
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {order.lojas.map((loja) => (
                  <div key={loja.store_id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-black text-slate-900 dark:text-white">
                      <Store className="w-4 h-4 text-[#FF6B00]" />
                      <span>{loja.store_name}</span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      {loja.items.length} artigo{loja.items.length > 1 ? 's' : ''} preparado{loja.items.length > 1 ? 's' : ''} para expedição a partir de <strong className="text-slate-700 dark:text-slate-300">{loja.store_province}</strong>.
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Printable Receipt */}
        {activeTab === 'receipt' && (
          <div className="p-6 sm:p-8 space-y-6 print:p-0">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  ZUNGA Marketplace - Factura Proforma / Recibo
                </h3>
                <p className="text-xs text-slate-500">
                  Nº de Registo: {order.numero_pedido} | Emissão: {order.data_criacao}
                </p>
              </div>

              <button
                onClick={handlePrintReceipt}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-[#FF6B00] hover:text-white text-slate-800 dark:text-slate-200 font-bold text-xs transition-colors flex items-center gap-1.5 print:hidden"
              >
                <Printer className="w-4 h-4" />
                <span>Imprimir Recibo</span>
              </button>
            </div>

            {/* Address & Payment Info Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-[10px] font-bold uppercase text-slate-400">Dados do Cliente:</span>
                <div className="font-bold text-slate-900 dark:text-white">{order.cliente_nome}</div>
                <div className="text-slate-500">{order.cliente_email} | {order.cliente_telefone}</div>
                <div className="text-slate-500 pt-1">
                  Morada: {order.morada.street}, {order.morada.neighborhood}, {order.morada.municipality}, {order.morada.province}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-[10px] font-bold uppercase text-slate-400">Método de Pagamento:</span>
                <div className="font-bold text-[#FF6B00] uppercase">{order.metodo_pagamento}</div>
                <div className="text-slate-500">Estado: {order.estado}</div>
                <div className="text-emerald-600 dark:text-emerald-400 font-bold pt-1">
                  Protegido por ZUNGA Protect Guarantee
                </div>
              </div>
            </div>

            {/* Items Table */}
            <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden text-xs">
              <table className="w-full text-left">
                <thead className="bg-slate-100 dark:bg-slate-800 font-bold text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="p-3">Artigo</th>
                    <th className="p-3">Loja</th>
                    <th className="p-3 text-center">Qtd</th>
                    <th className="p-3 text-right">Preço Un.</th>
                    <th className="p-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {order.lojas.flatMap(l => l.items).map((item) => (
                    <tr key={item.id}>
                      <td className="p-3 font-semibold text-slate-900 dark:text-white">{item.product_name}</td>
                      <td className="p-3 text-slate-500">{item.store_name}</td>
                      <td className="p-3 text-center font-bold">{item.quantidade}</td>
                      <td className="p-3 text-right">{item.preco.toLocaleString('pt-AO')} Kz</td>
                      <td className="p-3 text-right font-black text-[#FF6B00]">{item.subtotal.toLocaleString('pt-AO')} Kz</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Financial Totals */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 text-xs max-w-xs ml-auto">
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Subtotal:</span>
                <span className="font-bold">{order.subtotal.toLocaleString('pt-AO')} Kz</span>
              </div>
              {order.desconto > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold">
                  <span>Desconto:</span>
                  <span>-{order.desconto.toLocaleString('pt-AO')} Kz</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Taxa de Entrega:</span>
                <span>{order.entrega === 0 ? 'Grátis' : `${order.entrega.toLocaleString('pt-AO')} Kz`}</span>
              </div>
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between text-sm font-black text-slate-900 dark:text-white">
                <span>Total Pago:</span>
                <span className="text-[#FF6B00] text-base">{order.total.toLocaleString('pt-AO')} Kz</span>
              </div>
            </div>

          </div>
        )}

      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
        <button
          onClick={() => onNavigate('/')}
          className="px-6 py-3.5 rounded-2xl border border-slate-300 dark:border-slate-700 hover:border-[#FF6B00] text-slate-800 dark:text-slate-200 font-bold text-xs transition-colors w-full sm:w-auto"
        >
          Voltar à Página Inicial
        </button>

        <button
          onClick={() => onNavigate('/dashboard-cliente')}
          className="px-8 py-3.5 rounded-2xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-xs shadow-xl shadow-[#FF6B00]/30 transition-all flex items-center justify-center gap-2 w-full sm:w-auto"
        >
          <span>Acompanhar Pedido no Painel</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
};
