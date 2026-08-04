import React, { useState } from 'react';
import { useOrders } from '../../context/OrderContext';
import { Order, OrderStatus, OrderFilterOptions } from '../../types/order';
import { OrderDetailModal } from './OrderDetailModal';
import { OrderFilterBar } from './OrderFilterBar';
import { 
  Store, 
  Package, 
  Clock, 
  Truck, 
  CheckCircle2, 
  XCircle, 
  Printer, 
  Eye, 
  TrendingUp, 
  DollarSign, 
  AlertCircle,
  ChevronRight,
  Filter,
  ShieldCheck,
  FileText
} from 'lucide-react';

interface VendorOrderManagerProps {
  storeId?: string;
  storeName?: string;
  onNavigate?: (path: string) => void;
}

export const VendorOrderManager: React.FC<VendorOrderManagerProps> = ({
  storeId = 'st-1',
  storeName = 'Electrónica Zunga',
  onNavigate
}) => {
  const { 
    getFilteredOrders, 
    getVendorStats, 
    updateOrderStatus, 
    cancelOrder, 
    generateInvoicePDF, 
    exportOrdersToCSV 
  } = useOrders();

  const [activeTab, setActiveTab] = useState<'NOVAS' | 'EM_PREPARACAO' | 'EM_TRANSITO' | 'CONCLUIDAS' | 'CANCELADAS' | 'TODAS'>('NOVAS');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [filterOptions, setFilterOptions] = useState<OrderFilterOptions>({
    estado: 'TODOS',
    searchQuery: '',
    storeId,
  });

  const vendorStats = getVendorStats(storeId);
  const allOrders = getFilteredOrders({ ...filterOptions, storeId });

  // Filter orders according to tab selection
  const filteredTabOrders = allOrders.filter(order => {
    switch (activeTab) {
      case 'NOVAS':
        return order.estado === 'AGUARDANDO_CONFIRMACAO' || order.estado === 'PENDENTE';
      case 'EM_PREPARACAO':
        return order.estado === 'CONFIRMADO' || order.estado === 'EM_PREPARACAO' || order.estado === 'PRONTO_PARA_ENVIO';
      case 'EM_TRANSITO':
        return order.estado === 'EM_TRANSITO';
      case 'CONCLUIDAS':
        return order.estado === 'ENTREGUE';
      case 'CANCELADAS':
        return order.estado === 'CANCELADO' || order.estado === 'REEMBOLSADO';
      default:
        return true;
    }
  });

  const handleQuickConfirm = async (orderId: string) => {
    await updateOrderStatus(orderId, 'CONFIRMADO', 'VENDEDOR', 'Encomenda aceite e confirmada pela loja.');
  };

  const handleQuickPrepare = async (orderId: string) => {
    await updateOrderStatus(orderId, 'EM_PREPARACAO', 'VENDEDOR', 'Produtos encaminhados para a bancada de embalagem.');
  };

  const handleQuickDispatch = async (orderId: string) => {
    await updateOrderStatus(orderId, 'EM_TRANSITO', 'VENDEDOR', 'Encomenda entregue à equipa de logística ZUNGA Express.');
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#1E293B] via-slate-900 to-[#1E293B] p-6 rounded-3xl text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4 border border-slate-800">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#FF6B00] flex items-center justify-center text-white shadow-lg shadow-[#FF6B00]/30 shrink-0">
            <Store className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black tracking-tight">{storeName}</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-[10px] uppercase tracking-wider border border-emerald-500/30">
                Loja Verificada
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Módulo Enterprise de Gestão de Pedidos e Expedição Multi-Loja
            </p>
          </div>
        </div>

        <button
          onClick={() => exportOrdersToCSV(allOrders)}
          className="px-5 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-xs flex items-center gap-2 shadow-lg transition-colors self-start md:self-auto"
        >
          <FileText className="w-4 h-4" />
          <span>Exportar Relatório Global</span>
        </button>
      </div>

      {/* Vendor Key Performance Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white dark:bg-[#1E293B] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider">
            <span>Total Encomendas</span>
            <Package className="w-4 h-4 text-[#FF6B00]" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {vendorStats.totalEncomendas}
          </div>
          <div className="text-[11px] text-slate-500">
            <span className="text-emerald-500 font-bold">{vendorStats.concluidas}</span> entregues com sucesso
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E293B] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider">
            <span>Receita Vendida</span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
            {vendorStats.valorVendidoKz.toLocaleString('pt-AO')} <span className="text-xs">Kz</span>
          </div>
          <div className="text-[11px] text-slate-500">
            Ticket médio: <span className="font-bold">{vendorStats.ticketMedioKz.toLocaleString('pt-AO')} Kz</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E293B] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider">
            <span>Novos Pedidos</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-500">
            {vendorStats.novasEncomendas}
          </div>
          <div className="text-[11px] text-slate-500">
            Requer confirmação da loja
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E293B] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider">
            <span>Taxa Cancelamento</span>
            <AlertCircle className="w-4 h-4 text-red-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {vendorStats.taxaCancelamentoPercent}%
          </div>
          <div className="text-[11px] text-slate-500">
            {vendorStats.canceladas} pedido{vendorStats.canceladas !== 1 ? 's' : ''} cancelado{vendorStats.canceladas !== 1 ? 's' : ''}
          </div>
        </div>

      </div>

      {/* Filter Component */}
      <OrderFilterBar
        filterOptions={filterOptions}
        onFilterChange={setFilterOptions}
        onExportCSV={() => exportOrdersToCSV(filteredTabOrders)}
        totalCount={filteredTabOrders.length}
      />

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200 dark:border-slate-800 text-xs font-bold">
        {[
          { id: 'NOVAS', label: `Novas (${vendorStats.novasEncomendas})`, icon: Clock, highlight: vendorStats.novasEncomendas > 0 },
          { id: 'EM_PREPARACAO', label: `Em Preparação (${vendorStats.emPreparacao})`, icon: Package },
          { id: 'EM_TRANSITO', label: `Em Trânsito (${vendorStats.emTransito})`, icon: Truck },
          { id: 'CONCLUIDAS', label: `Concluídas (${vendorStats.concluidas})`, icon: CheckCircle2 },
          { id: 'CANCELADAS', label: `Canceladas (${vendorStats.canceladas})`, icon: XCircle },
          { id: 'TODAS', label: `Todas (${vendorStats.totalEncomendas})`, icon: Store },
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-xl flex items-center gap-2 whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/20'
                  : 'bg-white dark:bg-[#1E293B] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.highlight && !isActive && (
                <span className="w-2 h-2 rounded-full bg-[#FF6B00] animate-pulse" />
              )}
            </button>
          );
        })}
      </div>

      {/* Order Cards List */}
      {filteredTabOrders.length === 0 ? (
        <div className="bg-white dark:bg-[#1E293B] rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mx-auto">
            <Package className="w-8 h-8" />
          </div>
          <h3 className="font-bold text-base text-slate-800 dark:text-white">Nenhuma encomenda nesta categoria</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Não existem pedidos correspondentes ao filtro ativo neste momento.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTabOrders.map(order => {
            // Find relevant sub-order for this store
            const subOrder = order.sub_encomendas.find(s => s.store_id === storeId) || order.sub_encomendas[0];

            return (
              <div 
                key={order.id} 
                className="bg-white dark:bg-[#1E293B] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:border-[#FF6B00]/50 transition-all space-y-4"
              >
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-slate-900 dark:text-white text-base font-mono">
                        {subOrder?.numero_sub_pedido || order.numero}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold uppercase text-[10px]">
                        {order.metodo_pagamento}
                      </span>
                    </div>
                    <span className="text-slate-400">
                      Cliente: <strong className="text-slate-700 dark:text-slate-300">{order.cliente_nome}</strong> ({order.morada.province}, {order.morada.municipality})
                    </span>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <div className="text-right">
                      <div className="text-xs text-slate-400">Total do Pedido</div>
                      <div className="text-base font-black text-[#FF6B00]">
                        {(subOrder?.total || order.total).toLocaleString('pt-AO')} Kz
                      </div>
                    </div>

                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center gap-1 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Detalhes</span>
                    </button>
                  </div>
                </div>

                {/* Items Summary Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {subOrder?.items.map(item => (
                    <div key={item.id} className="flex items-center gap-3 p-2 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                      <img 
                        src={item.product_image} 
                        alt={item.product_name} 
                        className="w-12 h-12 rounded-lg object-cover bg-slate-200 shrink-0" 
                      />
                      <div className="flex-1 min-w-0 text-xs">
                        <div className="font-bold text-slate-900 dark:text-white truncate">{item.product_name}</div>
                        <div className="text-slate-400 text-[11px]">
                          SKU: {item.product_sku || 'N/A'} • {item.quantidade}x ({item.preco.toLocaleString('pt-AO')} Kz)
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Bottom Quick Action Bar for Vendor */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <div className="text-slate-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Data: {new Date(order.created_at).toLocaleDateString('pt-AO')}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    
                    {/* Print Packing Slip */}
                    <button
                      onClick={() => generateInvoicePDF(order)}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1 transition-colors"
                    >
                      <Printer className="w-3.5 h-3.5 text-[#FF6B00]" />
                      <span>Guia de Envio PDF</span>
                    </button>

                    {/* Dynamic Action based on state */}
                    {(order.estado === 'AGUARDANDO_CONFIRMACAO' || order.estado === 'PENDENTE') && (
                      <button
                        onClick={() => handleQuickConfirm(order.id)}
                        className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1 transition-colors shadow-sm"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Aprovar Encomenda</span>
                      </button>
                    )}

                    {order.estado === 'CONFIRMADO' && (
                      <button
                        onClick={() => handleQuickPrepare(order.id)}
                        className="px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold flex items-center gap-1 transition-colors shadow-sm"
                      >
                        <Package className="w-3.5 h-3.5" />
                        <span>Iniciar Embalagem</span>
                      </button>
                    )}

                    {order.estado === 'EM_PREPARACAO' && (
                      <button
                        onClick={() => handleQuickDispatch(order.id)}
                        className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex items-center gap-1 transition-colors shadow-sm"
                      >
                        <Truck className="w-3.5 h-3.5" />
                        <span>Despachar P/ Envio</span>
                      </button>
                    )}

                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Detailed View Modal */}
      <OrderDetailModal
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        order={selectedOrder}
        userRole="VENDEDOR"
        onNavigate={onNavigate}
      />

    </div>
  );
};
