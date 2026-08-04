import React, { useState } from 'react';
import { useOrders } from '../../context/OrderContext';
import { Order, OrderFilterOptions, OrderStatus } from '../../types/order';
import { OrderDetailModal } from './OrderDetailModal';
import { OrderFilterBar } from './OrderFilterBar';
import { 
  ShieldCheck, 
  DollarSign, 
  TrendingUp, 
  Package, 
  MapPin, 
  Store, 
  RotateCcw, 
  Eye, 
  Download, 
  XCircle, 
  CheckCircle2, 
  BarChart2,
  Users,
  Building
} from 'lucide-react';

interface AdminOrderManagerProps {
  onNavigate?: (path: string) => void;
}

export const AdminOrderManager: React.FC<AdminOrderManagerProps> = ({ onNavigate }) => {
  const { getFilteredOrders, getAdminStats, exportOrdersToCSV } = useOrders();

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [filterOptions, setFilterOptions] = useState<OrderFilterOptions>({
    estado: 'TODOS',
    searchQuery: '',
    provincia: 'TODAS',
  });

  const adminStats = getAdminStats();
  const filteredOrders = getFilteredOrders(filterOptions);

  return (
    <div className="space-y-6">
      
      {/* Admin Header */}
      <div className="bg-gradient-to-r from-slate-900 via-[#1E293B] to-slate-900 p-6 rounded-3xl text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4 border border-slate-800">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#FF6B00] flex items-center justify-center text-white shadow-lg shadow-[#FF6B00]/30 shrink-0">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black tracking-tight">Gestão Global de Encomendas ZUNGA</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 font-bold text-[10px] uppercase tracking-wider border border-purple-500/30">
                Painel Executivo
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Supervisão centralizada de transações, reembolsos, auditoria e logística nacional
            </p>
          </div>
        </div>

        <button
          onClick={() => exportOrdersToCSV(filteredOrders)}
          className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 shadow-lg transition-colors self-start md:self-auto"
        >
          <Download className="w-4 h-4" />
          <span>Exportar Dados Globais (CSV)</span>
        </button>
      </div>

      {/* Admin Key Metrics Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white dark:bg-[#1E293B] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider">
            <span>Volume de Vendas Plataforma</span>
            <DollarSign className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {adminStats.receitaGeralKz.toLocaleString('pt-AO')} <span className="text-xs">Kz</span>
          </div>
          <div className="text-[11px] text-slate-500">
            Total bruto transacionado
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E293B] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider">
            <span>Total Encomendas</span>
            <Package className="w-4 h-4 text-[#FF6B00]" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {adminStats.totalEncomendas}
          </div>
          <div className="text-[11px] text-slate-500">
            Registadas em todos os vendedores
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E293B] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider">
            <span>Taxa de Sucesso Entrega</span>
            <TrendingUp className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-black text-blue-600 dark:text-blue-400">
            {adminStats.taxaEntregaSucessoPercent}%
          </div>
          <div className="text-[11px] text-slate-500">
            Encomendas entregues sem incidentes
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E293B] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider">
            <span>Lojas Ativas em Vendas</span>
            <Store className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {adminStats.encomendasPorLoja.length}
          </div>
          <div className="text-[11px] text-slate-500">
            Parceiros comerciais com encomendas
          </div>
        </div>

      </div>

      {/* Top Stores Breakdown */}
      {adminStats.encomendasPorLoja.length > 0 && (
        <div className="bg-white dark:bg-[#1E293B] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
            <Building className="w-4 h-4 text-[#FF6B00]" />
            Ranking de Lojas com Maior Volume de Vendas
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {adminStats.encomendasPorLoja.slice(0, 3).map((st, idx) => (
              <div key={st.storeId} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#FF6B00]/10 text-[#FF6B00] font-black text-xs flex items-center justify-center">
                    #{idx + 1}
                  </div>
                  <div>
                    <div className="font-bold text-xs text-slate-900 dark:text-white">{st.storeName}</div>
                    <div className="text-[11px] text-slate-400">{st.totalOrders} encomenda{st.totalOrders !== 1 ? 's' : ''}</div>
                  </div>
                </div>
                <div className="font-black text-xs text-emerald-600 dark:text-emerald-400">
                  {st.totalRevenueKz.toLocaleString('pt-AO')} Kz
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <OrderFilterBar
        filterOptions={filterOptions}
        onFilterChange={setFilterOptions}
        onExportCSV={() => exportOrdersToCSV(filteredOrders)}
        totalCount={filteredOrders.length}
      />

      {/* Global Orders Data Table */}
      <div className="bg-white dark:bg-[#1E293B] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="p-4">Encomenda</th>
                <th className="p-4">Cliente / Contacto</th>
                <th className="p-4">Província</th>
                <th className="p-4">Estado</th>
                <th className="p-4">Pagamento</th>
                <th className="p-4 text-right">Total (Kz)</th>
                <th className="p-4 text-center">Ações Executivas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-slate-400">
                    Nenhuma encomenda encontrada com os critérios selecionados.
                  </td>
                </tr>
              ) : (
                filteredOrders.map(order => {
                  const badgeClass = 
                    order.estado === 'ENTREGUE' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' :
                    order.estado === 'EM_TRANSITO' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300' :
                    order.estado === 'CANCELADO' || order.estado === 'REEMBOLSADO' ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300' :
                    'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300';

                  return (
                    <tr key={order.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                      
                      <td className="p-4">
                        <div className="font-black text-slate-900 dark:text-white font-mono text-xs">
                          {order.numero}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {new Date(order.created_at).toLocaleDateString('pt-AO')}
                        </div>
                      </td>

                      <td className="p-4">
                        <div className="font-bold text-slate-900 dark:text-white">{order.cliente_nome}</div>
                        <div className="text-[11px] text-slate-400">{order.cliente_telefone}</div>
                      </td>

                      <td className="p-4">
                        <span className="inline-flex items-center gap-1 font-bold text-slate-700 dark:text-slate-300">
                          <MapPin className="w-3 h-3 text-[#FF6B00]" />
                          {order.morada.province}
                        </span>
                      </td>

                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full font-bold text-[10px] uppercase ${badgeClass}`}>
                          {order.estado.replace(/_/g, ' ')}
                        </span>
                      </td>

                      <td className="p-4 font-bold uppercase text-[10px] text-slate-600 dark:text-slate-400">
                        {order.metodo_pagamento}
                      </td>

                      <td className="p-4 text-right font-black text-slate-900 dark:text-white text-xs">
                        {order.total.toLocaleString('pt-AO')} Kz
                      </td>

                      <td className="p-4 text-center">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-[#FF6B00] text-white font-bold text-[11px] transition-colors inline-flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Gerir</span>
                        </button>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal for Admin */}
      <OrderDetailModal
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        order={selectedOrder}
        userRole="ADMIN"
        onNavigate={onNavigate}
      />

    </div>
  );
};
