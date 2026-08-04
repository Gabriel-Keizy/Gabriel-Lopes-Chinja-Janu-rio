import React, { useState } from 'react';
import { Order, OrderStatus, RefundType } from '../../types/order';
import { useOrders } from '../../context/OrderContext';
import { useAuth } from '../../context/AuthContext';
import { OrderTimeline } from './OrderTimeline';
import { OrderHistoryModal } from './OrderHistoryModal';
import { 
  X, 
  Printer, 
  Download, 
  Package, 
  MapPin, 
  CreditCard, 
  Truck, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  RotateCcw,
  Store,
  User,
  Phone,
  Mail,
  ShieldCheck,
  ChevronDown,
  MessageSquare,
  FileText
} from 'lucide-react';

interface OrderDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order | null;
  userRole?: 'CLIENTE' | 'VENDEDOR' | 'ADMIN';
  onNavigate?: (path: string) => void;
}

export const OrderDetailModal: React.FC<OrderDetailModalProps> = ({
  isOpen,
  onClose,
  order,
  userRole = 'CLIENTE',
  onNavigate
}) => {
  const { updateOrderStatus, cancelOrder, processRefund, generateInvoicePDF, addToast } = useOrders() as any;
  const { user } = useAuth();

  const [showAuditModal, setShowAuditModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  // Refund Dialog state
  const [showRefundDialog, setShowRefundDialog] = useState(false);
  const [refundType, setRefundType] = useState<RefundType>('total');
  const [refundAmount, setRefundAmount] = useState<number>(order?.total || 0);
  const [refundReason, setRefundReason] = useState('');

  // Status Change State
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus>(order?.estado || 'PENDENTE');
  const [statusNote, setStatusNote] = useState('');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  if (!isOpen || !order) return null;

  const activeRole = userRole || user?.tipo_utilizador || 'CLIENTE';

  const handleStatusUpdateSubmit = async () => {
    setIsUpdatingStatus(true);
    await updateOrderStatus(order.id, selectedStatus, activeRole, statusNote);
    setIsUpdatingStatus(false);
    setStatusNote('');
  };

  const handleCancelSubmit = async () => {
    if (!cancelReason.trim()) {
      addToast('error', 'Motivo Obrigatório', 'Por favor insira o motivo do cancelamento.');
      return;
    }
    const ok = await cancelOrder(order.id, activeRole, cancelReason);
    if (ok) {
      setShowCancelDialog(false);
      setCancelReason('');
    }
  };

  const handleRefundSubmit = async () => {
    if (!refundReason.trim()) {
      addToast('error', 'Motivo Obrigatório', 'Insira a justificativa do reembolso.');
      return;
    }
    const ok = await processRefund(order.id, refundType, refundAmount, refundReason);
    if (ok) {
      setShowRefundDialog(false);
      setRefundReason('');
    }
  };

  // Status Badge Colors
  const getStatusBadgeClass = (st: OrderStatus) => {
    switch (st) {
      case 'ENTREGUE':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300';
      case 'EM_TRANSITO':
      case 'PRONTO_PARA_ENVIO':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300';
      case 'CONFIRMADO':
      case 'EM_PREPARACAO':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300';
      case 'CANCELADO':
      case 'REEMBOLSADO':
        return 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300';
      default:
        return 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300';
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
        <div className="bg-white dark:bg-[#1E293B] rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden my-auto animate-in zoom-in-95 duration-200">
          
          {/* Modal Header */}
          <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                  {order.numero}
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${getStatusBadgeClass(order.estado)}`}>
                  {order.estado.replace(/_/g, ' ')}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Efetuado em {new Date(order.created_at).toLocaleDateString('pt-AO', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>

            {/* Quick Action Tools */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => generateInvoicePDF(order)}
                className="px-3.5 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 font-bold text-xs text-slate-800 dark:text-slate-200 flex items-center gap-1.5 transition-colors"
                title="Imprimir Fatura PDF"
              >
                <Printer className="w-4 h-4 text-[#FF6B00]" />
                <span className="hidden sm:inline">Baixar Fatura</span>
              </button>

              <button
                onClick={() => setShowAuditModal(true)}
                className="px-3.5 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 font-bold text-xs text-slate-800 dark:text-slate-200 flex items-center gap-1.5 transition-colors"
                title="Ver Histórico de Alterações"
              >
                <Clock className="w-4 h-4 text-blue-500" />
                <span className="hidden sm:inline">Histórico</span>
              </button>

              <button
                onClick={onClose}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Modal Body */}
          <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1 text-xs">
            
            {/* Visual Lifecycle Progress Timeline */}
            <OrderTimeline 
              status={order.estado} 
              createdAt={order.created_at} 
              updatedAt={order.updated_at}
              trackingNumber={order.sub_encomendas[0]?.numero_sub_pedido}
            />

            {/* Role-Specific Action Controls */}
            {(activeRole === 'VENDEDOR' || activeRole === 'ADMIN') && order.estado !== 'CANCELADO' && order.estado !== 'REEMBOLSADO' && (
              <div className="p-4 rounded-2xl bg-orange-50/70 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-900/50 space-y-3">
                <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#FF6B00]" />
                    Gestão do Estado ({activeRole})
                  </span>
                  <span className="text-[11px] text-slate-500">Alterar e notificar o cliente automaticamente</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Novo Estado:</label>
                    <select
                      value={selectedStatus}
                      onChange={(e) => setSelectedStatus(e.target.value as OrderStatus)}
                      className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold text-slate-900 dark:text-white"
                    >
                      <option value="AGUARDANDO_CONFIRMACAO">Aguardando Confirmação</option>
                      <option value="CONFIRMADO">Confirmado pela Loja</option>
                      <option value="EM_PREPARACAO">Em Preparação</option>
                      <option value="PRONTO_PARA_ENVIO">Pronto para Envio</option>
                      <option value="EM_TRANSITO">Em Trânsito / Enviado</option>
                      <option value="ENTREGUE">Entregue ao Cliente</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Observação Interna / Nota ao Cliente:</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={statusNote}
                        onChange={(e) => setStatusNote(e.target.value)}
                        placeholder="Ex: Produto pronto no armazém de Talatona"
                        className="flex-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                      />
                      <button
                        onClick={handleStatusUpdateSubmit}
                        disabled={isUpdatingStatus}
                        className="px-4 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold transition-colors shrink-0"
                      >
                        Atualizar
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Multi-Loja Sub-Orders / Products List */}
            <div className="space-y-4">
              <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center justify-between">
                <span>Artigos e Lojas do Pedido ({order.sub_encomendas.length} loja{order.sub_encomendas.length > 1 ? 's' : ''})</span>
                {order.sub_encomendas.length > 1 && (
                  <span className="text-[11px] font-normal text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 rounded-full border border-amber-200">
                    Checkout Multi-Loja (Sub-encomendas Geradas)
                  </span>
                )}
              </h3>

              {order.sub_encomendas.map((subOrder) => (
                <div key={subOrder.id} className="bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                  {/* Store Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/80 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <Store className="w-4 h-4 text-[#FF6B00]" />
                      <span className="font-bold text-slate-900 dark:text-white">{subOrder.store_name}</span>
                      <span className="text-[10px] text-slate-400 font-mono">({subOrder.numero_sub_pedido})</span>
                    </div>

                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${getStatusBadgeClass(subOrder.estado)}`}>
                      {subOrder.estado.replace(/_/g, ' ')}
                    </span>
                  </div>

                  {/* Items List */}
                  <div className="space-y-2">
                    {subOrder.items.map((item) => (
                      <div key={item.id} className="flex items-center justify-between gap-3 p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                        <img 
                          src={item.product_image} 
                          alt={item.product_name} 
                          className="w-12 h-12 rounded-lg object-cover bg-slate-100 shrink-0" 
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-slate-900 dark:text-white truncate">{item.product_name}</h4>
                          <div className="text-[11px] text-slate-400">
                            Qtd: <span className="font-bold text-slate-700 dark:text-slate-300">{item.quantidade}x</span> • Preço Unit.: {item.preco.toLocaleString('pt-AO')} Kz
                          </div>
                        </div>
                        <div className="font-black text-slate-900 dark:text-white shrink-0">
                          {item.subtotal.toLocaleString('pt-AO')} Kz
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Vendor Observation */}
                  {subOrder.observacoes_vendedor && (
                    <div className="p-2.5 rounded-xl bg-blue-50/50 dark:bg-blue-950/20 text-[11px] text-blue-900 dark:text-blue-200">
                      <strong>Nota da Loja:</strong> {subOrder.observacoes_vendedor}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Two Column Grid: Address & Payment Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Address Box */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-xs">
                  <MapPin className="w-4 h-4 text-[#FF6B00]" />
                  <span>Morada e Contacto de Entrega</span>
                </div>
                <div className="text-slate-700 dark:text-slate-300 space-y-0.5">
                  <p className="font-bold">{order.cliente_nome}</p>
                  <p>{order.morada.street}, {order.morada.neighborhood}</p>
                  <p>{order.morada.municipality}, {order.morada.province} - Angola</p>
                  <p className="text-slate-400 pt-1">
                    <Phone className="w-3 h-3 inline mr-1" />
                    {order.cliente_telefone} | {order.cliente_email}
                  </p>
                </div>
              </div>

              {/* Payment Box */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-xs">
                  <CreditCard className="w-4 h-4 text-emerald-500" />
                  <span>Pagamento e Envio</span>
                </div>
                <div className="text-slate-700 dark:text-slate-300 space-y-1">
                  <p><strong>Método de Pagamento:</strong> <span className="uppercase font-bold text-emerald-600">{order.metodo_pagamento}</span></p>
                  <p><strong>Método de Envio:</strong> {order.metodo_entrega.replace(/_/g, ' ')}</p>
                  {order.dados_pagamento?.telefone_mcx && (
                    <p className="text-slate-400">MCX Tel: {order.dados_pagamento.telefone_mcx}</p>
                  )}
                  {order.dados_pagamento?.comprovativo_nome && (
                    <p className="text-slate-400">Comprovativo: {order.dados_pagamento.comprovativo_nome}</p>
                  )}
                </div>
              </div>

            </div>

            {/* Financial Totals Breakdown */}
            <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-2">
              <div className="flex justify-between text-slate-300">
                <span>Subtotal Artigos:</span>
                <span className="font-bold">{order.subtotal.toLocaleString('pt-AO')} Kz</span>
              </div>
              {order.desconto > 0 && (
                <div className="flex justify-between text-emerald-400 font-bold">
                  <span>Desconto Aplicado:</span>
                  <span>-{order.desconto.toLocaleString('pt-AO')} Kz</span>
                </div>
              )}
              <div className="flex justify-between text-slate-300">
                <span>Taxa de Envio:</span>
                <span>{order.valor_entrega.toLocaleString('pt-AO')} Kz</span>
              </div>
              <div className="pt-2 border-t border-slate-800 flex justify-between text-base font-black">
                <span>Total Geral:</span>
                <span className="text-xl text-[#FF6B00]">{order.total.toLocaleString('pt-AO')} Kz</span>
              </div>
            </div>

            {/* Refund details if present */}
            {order.reembolso && (
              <div className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900 space-y-1">
                <div className="font-bold text-purple-900 dark:text-purple-200 flex items-center gap-1.5">
                  <RotateCcw className="w-4 h-4 text-purple-600" />
                  <span>Detalhes do Reembolso Processado</span>
                </div>
                <p className="text-purple-700 dark:text-purple-300">
                  Tipo: <strong className="uppercase">{order.reembolso.tipo}</strong> | Valor: <strong>{order.reembolso.valor.toLocaleString('pt-AO')} Kz</strong>
                </p>
                <p className="text-purple-600 dark:text-purple-400 italic">
                  Motivo: "{order.reembolso.motivo}" (Processado por: {order.reembolso.processado_por})
                </p>
              </div>
            )}

            {/* Action Bar: Cancel & Refund Triggers */}
            {order.estado !== 'CANCELADO' && order.estado !== 'REEMBOLSADO' && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                
                {/* Client or Vendor or Admin can trigger cancellation if allowed */}
                <button
                  onClick={() => setShowCancelDialog(true)}
                  className="px-4 py-2.5 rounded-xl border border-red-200 dark:border-red-900 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 font-bold flex items-center gap-1.5 transition-colors"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Cancelar Encomenda</span>
                </button>

                {/* Admin can process refund */}
                {activeRole === 'ADMIN' && (
                  <button
                    onClick={() => setShowRefundDialog(true)}
                    className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Processar Reembolso</span>
                  </button>
                )}

              </div>
            )}

          </div>

          {/* Modal Footer */}
          <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex justify-end">
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-slate-700 hover:bg-slate-800 font-bold text-xs transition-colors"
            >
              Fechar Detalhes
            </button>
          </div>

        </div>
      </div>

      {/* Cancel Dialog Modal */}
      {showCancelDialog && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1E293B] rounded-3xl border border-slate-200 dark:border-slate-800 p-6 max-w-md w-full space-y-4 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white text-base">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              <span>Confirmar Cancelamento</span>
            </div>
            <p className="text-xs text-slate-500">
              Por favor forneça o motivo do cancelamento da encomenda <strong>{order.numero}</strong>.
            </p>
            <textarea
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Ex: Indisponibilidade de stock ou alteração de decisão pelo cliente..."
              rows={3}
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs text-slate-900 dark:text-white font-medium"
            />
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowCancelDialog(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400"
              >
                Voltar
              </button>
              <button
                onClick={handleCancelSubmit}
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs"
              >
                Confirmar Cancelamento
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Refund Dialog Modal */}
      {showRefundDialog && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1E293B] rounded-3xl border border-slate-200 dark:border-slate-800 p-6 max-w-md w-full space-y-4 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white text-base">
              <RotateCcw className="w-5 h-5 text-purple-500" />
              <span>Processar Reembolso</span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Tipo de Reembolso:</label>
                <select
                  value={refundType}
                  onChange={(e) => setRefundType(e.target.value as RefundType)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-bold text-slate-900 dark:text-white"
                >
                  <option value="total">Reembolso Total</option>
                  <option value="parcial">Reembolso Parcial</option>
                  <option value="credito_carteira">Crédito em Carteira ZUNGA</option>
                  <option value="estorno">Estorno de Pagamento MCX/Banco</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Valor do Reembolso (Kz):</label>
                <input
                  type="number"
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-bold text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Justificativa Financeira:</label>
                <textarea
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  placeholder="Ex: Devolução autorizada pelo suporte devido a item com defeito."
                  rows={2}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white font-medium"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowRefundDialog(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400"
              >
                Voltar
              </button>
              <button
                onClick={handleRefundSubmit}
                className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs"
              >
                Concluir Reembolso
              </button>
            </div>
          </div>
        </div>
      )}

      {/* History Audit Log Modal */}
      <OrderHistoryModal
        isOpen={showAuditModal}
        onClose={() => setShowAuditModal(false)}
        orderNumber={order.numero}
        historyLogs={order.historico}
      />
    </>
  );
};
