import React from 'react';
import { OrderFilterOptions, OrderStatus } from '../../types/order';
import { Search, Filter, Download, Calendar, MapPin, CreditCard, RefreshCw } from 'lucide-react';

interface OrderFilterBarProps {
  filterOptions: OrderFilterOptions;
  onFilterChange: (newOptions: OrderFilterOptions) => void;
  onExportCSV?: () => void;
  totalCount: number;
}

const ANGOLA_PROVINCES = [
  'TODAS',
  'Luanda',
  'Benguela',
  'Huíla',
  'Huambo',
  'Cabinda',
  'Cuanza Sul',
  'Cuanza Norte',
  'Uíge',
  'Malanje',
  'Lunda Norte',
  'Lunda Sul',
  'Namibe',
  'Bié',
  'Cuando Cubango',
  'Zaire',
  'Bengo',
  'Moxico',
  'Cunene'
];

export const OrderFilterBar: React.FC<OrderFilterBarProps> = ({
  filterOptions,
  onFilterChange,
  onExportCSV,
  totalCount,
}) => {

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange({ ...filterOptions, searchQuery: e.target.value });
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({ ...filterOptions, estado: e.target.value as OrderStatus | 'TODOS' });
  };

  const handleProvinceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({ ...filterOptions, provincia: e.target.value });
  };

  const handlePaymentChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({ ...filterOptions, metodoPagamento: e.target.value as any });
  };

  const handleReset = () => {
    onFilterChange({
      estado: 'TODOS',
      searchQuery: '',
      provincia: 'TODAS',
      metodoPagamento: 'TODOS',
    });
  };

  return (
    <div className="bg-white dark:bg-[#1E293B] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
      
      {/* Search Input Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filterOptions.searchQuery || ''}
            onChange={handleSearchChange}
            placeholder="Pesquisar por nº de encomenda, cliente, email, telefone ou produto..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
          />
        </div>

        {/* Counter & CSV Export */}
        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700">
            {totalCount} Encomenda{totalCount !== 1 ? 's' : ''}
          </span>

          {onExportCSV && (
            <button
              onClick={onExportCSV}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-sm"
              title="Exportar para Excel / CSV"
            >
              <Download className="w-4 h-4" />
              <span>Exportar CSV</span>
            </button>
          )}
        </div>

      </div>

      {/* Dropdown Filters Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
        
        {/* Status Filter */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
            Estado da Encomenda
          </label>
          <select
            value={filterOptions.estado || 'TODOS'}
            onChange={handleStatusChange}
            className="w-full p-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white"
          >
            <option value="TODOS">Todos os Estados</option>
            <option value="AGUARDANDO_CONFIRMACAO">Aguardando Confirmação</option>
            <option value="CONFIRMADO">Confirmado</option>
            <option value="EM_PREPARACAO">Em Preparação</option>
            <option value="PRONTO_PARA_ENVIO">Pronto para Envio</option>
            <option value="EM_TRANSITO">Em Trânsito</option>
            <option value="ENTREGUE">Entregue</option>
            <option value="CANCELADO">Cancelado</option>
            <option value="REEMBOLSADO">Reembolsado</option>
          </select>
        </div>

        {/* Province Filter */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
            Província
          </label>
          <select
            value={filterOptions.provincia || 'TODAS'}
            onChange={handleProvinceChange}
            className="w-full p-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white"
          >
            {ANGOLA_PROVINCES.map(p => (
              <option key={p} value={p}>{p === 'TODAS' ? 'Todas as Províncias' : p}</option>
            ))}
          </select>
        </div>

        {/* Payment Method Filter */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
            Método Pagamento
          </label>
          <select
            value={filterOptions.metodoPagamento || 'TODOS'}
            onChange={handlePaymentChange}
            className="w-full p-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white"
          >
            <option value="TODOS">Todos os Métodos</option>
            <option value="mcx">Multicaixa Express</option>
            <option value="bank_transfer">Transferência Bancária</option>
            <option value="pay_on_delivery">Pagamento na Entrega</option>
            <option value="zunga_pay">ZUNGA Pay</option>
          </select>
        </div>

        {/* Reset Button */}
        <div className="flex items-end">
          <button
            onClick={handleReset}
            className="w-full p-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Limpar Filtros</span>
          </button>
        </div>

      </div>

    </div>
  );
};
