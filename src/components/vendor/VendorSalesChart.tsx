import React, { useState } from 'react';
import { 
  ResponsiveContainer, 
  ComposedChart, 
  Area, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';
import { 
  TrendingUp, 
  DollarSign, 
  ShoppingBag, 
  Calendar, 
  Filter, 
  ArrowUpRight, 
  CheckCircle2, 
  Layers 
} from 'lucide-react';

interface SalesDataPoint {
  mes: string;
  mesFull: string;
  receita: number; // Em Kz
  pedidos: number;
  ticketMedio: number;
}

const MONTHLY_DATA_2026: SalesDataPoint[] = [
  { mes: 'Jan', mesFull: 'Janeiro 2026', receita: 1250000, pedidos: 28, ticketMedio: 44642 },
  { mes: 'Fev', mesFull: 'Fevereiro 2026', receita: 1480000, pedidos: 34, ticketMedio: 43529 },
  { mes: 'Mar', mesFull: 'Março 2026', receita: 1820000, pedidos: 42, ticketMedio: 43333 },
  { mes: 'Abr', mesFull: 'Abril 2026', receita: 1650000, pedidos: 38, ticketMedio: 43421 },
  { mes: 'Mai', mesFull: 'Maio 2026', receita: 2100000, pedidos: 49, ticketMedio: 42857 },
  { mes: 'Jun', mesFull: 'Junho 2026', receita: 2450000, pedidos: 56, ticketMedio: 43750 },
  { mes: 'Jul', mesFull: 'Julho 2026', receita: 2890000, pedidos: 65, ticketMedio: 44461 },
  { mes: 'Ago', mesFull: 'Agosto 2026', receita: 3120000, pedidos: 72, ticketMedio: 43333 },
];

export const VendorSalesChart: React.FC = () => {
  const [period, setPeriod] = useState<'all' | 'q2' | 'last3'>('all');
  const [showRevenue, setShowRevenue] = useState(true);
  const [showOrders, setShowOrders] = useState(true);

  let filteredData = MONTHLY_DATA_2026;
  if (period === 'last3') {
    filteredData = MONTHLY_DATA_2026.slice(-3);
  } else if (period === 'q2') {
    filteredData = MONTHLY_DATA_2026.slice(3, 7);
  }

  // Calculate summary metrics
  const totalReceita = filteredData.reduce((acc, curr) => acc + curr.receita, 0);
  const totalPedidos = filteredData.reduce((acc, curr) => acc + curr.pedidos, 0);
  const avgTicket = totalPedidos > 0 ? Math.round(totalReceita / totalPedidos) : 0;

  // Growth comparing last month to previous month
  const lastMonth = filteredData[filteredData.length - 1];
  const prevMonth = filteredData[filteredData.length - 2] || lastMonth;
  const growthRate = prevMonth.receita > 0 
    ? (((lastMonth.receita - prevMonth.receita) / prevMonth.receita) * 100).toFixed(1)
    : '0.0';

  const formatKz = (val: number) => {
    if (val >= 1000000) {
      return `${(val / 1000000).toFixed(1)}M Kz`;
    } else if (val >= 1000) {
      return `${(val / 1000).toFixed(0)}k Kz`;
    }
    return `${val.toLocaleString('pt-AO')} Kz`;
  };

  // Custom Recharts Tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const dataPoint = payload[0].payload as SalesDataPoint;
      return (
        <div className="bg-slate-900 text-white p-4 rounded-2xl border border-slate-700 shadow-2xl space-y-2 text-xs">
          <div className="font-bold text-slate-300 border-b border-slate-800 pb-1 flex items-center justify-between gap-4">
            <span>{dataPoint.mesFull}</span>
            <span className="text-[#FF6B00] font-black">{dataPoint.mes}</span>
          </div>

          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between gap-6">
              <span className="text-slate-400 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FF6B00]" />
                Receita Total:
              </span>
              <span className="font-black text-amber-400">
                {dataPoint.receita.toLocaleString('pt-AO')} Kz
              </span>
            </div>

            <div className="flex items-center justify-between gap-6">
              <span className="text-slate-400 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                Encomendas:
              </span>
              <span className="font-black text-cyan-300">
                {dataPoint.pedidos} pedidos
              </span>
            </div>

            <div className="flex items-center justify-between gap-6 pt-1 border-t border-slate-800/80 text-[11px]">
              <span className="text-slate-400">Ticket Médio:</span>
              <span className="font-bold text-slate-200">
                {dataPoint.ticketMedio.toLocaleString('pt-AO')} Kz
              </span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="p-6 rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 shadow-md space-y-6">
      {/* Chart Header & Controls */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF6B00]/10 text-[#FF6B00] text-xs font-bold uppercase tracking-wider mb-1">
            <TrendingUp className="w-3.5 h-3.5" /> Desempenho do Negócio
          </div>
          <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <span>Gráfico de Vendas & Receita Mensal</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
              <ArrowUpRight className="w-3.5 h-3.5" /> +{growthRate}% este mês
            </span>
          </h2>
          <p className="text-xs text-slate-500">
            Acompanhe a evolução do faturamento e número de pedidos entregues ao longo de 2026.
          </p>
        </div>

        {/* Filters & Toggles */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Period Selector */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold">
            <button
              onClick={() => setPeriod('all')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                period === 'all'
                  ? 'bg-white dark:bg-[#1E293B] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Ano 2026
            </button>
            <button
              onClick={() => setPeriod('q2')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                period === 'q2'
                  ? 'bg-white dark:bg-[#1E293B] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Abr - Jul
            </button>
            <button
              onClick={() => setPeriod('last3')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                period === 'last3'
                  ? 'bg-white dark:bg-[#1E293B] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Últimos 3 Mês
            </button>
          </div>

          {/* Metric Series Toggles */}
          <button
            onClick={() => setShowRevenue(!showRevenue)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 ${
              showRevenue
                ? 'bg-orange-500/10 text-[#FF6B00] border-orange-500/30'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF6B00]" />
            Receita
          </button>

          <button
            onClick={() => setShowOrders(!showOrders)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 ${
              showOrders
                ? 'bg-cyan-500/10 text-cyan-500 border-cyan-500/30'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
            Pedidos
          </button>
        </div>
      </div>

      {/* KPI Cards Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 flex items-center gap-3">
          <div className="p-3 rounded-xl bg-orange-500/10 text-[#FF6B00]">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-400">Faturamento no Período</div>
            <div className="text-lg font-black text-slate-900 dark:text-white">
              {totalReceita.toLocaleString('pt-AO')} Kz
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 flex items-center gap-3">
          <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-500">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-400">Total de Encomendas</div>
            <div className="text-lg font-black text-slate-900 dark:text-white">
              {totalPedidos} encomendas
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 flex items-center gap-3">
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-500">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-400">Ticket Médio por Venda</div>
            <div className="text-lg font-black text-slate-900 dark:text-white">
              {avgTicket.toLocaleString('pt-AO')} Kz
            </div>
          </div>
        </div>
      </div>

      {/* Recharts Main Canvas Container */}
      <div className="w-full h-80 pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={filteredData}
            margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#FF6B00" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#FF6B00" stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" opacity={0.15} vertical={false} />

            <XAxis 
              dataKey="mes" 
              tickLine={false} 
              axisLine={false} 
              tick={{ fill: '#94A3B8', fontSize: 11, fontWeight: 700 }}
            />

            {/* Left Y-Axis for Revenue */}
            <YAxis 
              yAxisId="left"
              orientation="left"
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#94A3B8', fontSize: 10, fontWeight: 600 }}
              tickFormatter={formatKz}
            />

            {/* Right Y-Axis for Orders */}
            <YAxis 
              yAxisId="right"
              orientation="right"
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#06B6D4', fontSize: 10, fontWeight: 600 }}
              tickFormatter={(val) => `${val} ped.`}
            />

            <Tooltip content={<CustomTooltip />} />

            {/* Revenue Area Curve */}
            {showRevenue && (
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="receita"
                name="Receita (Kz)"
                stroke="#FF6B00"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorRevenue)"
              />
            )}

            {/* Orders Bar Chart */}
            {showOrders && (
              <Bar
                yAxisId="right"
                dataKey="pedidos"
                name="Encomendas"
                fill="#06B6D4"
                radius={[6, 6, 0, 0]}
                barSize={20}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
