import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useOrders } from '../../context/OrderContext';
import { 
  FileText, 
  Receipt, 
  ShieldCheck, 
  DollarSign, 
  Download, 
  CheckCircle2, 
  Sparkles, 
  HelpCircle, 
  Building2, 
  ArrowRight, 
  QrCode, 
  Coins, 
  Zap, 
  Wallet,
  TrendingUp,
  Info
} from 'lucide-react';
import { motion } from 'motion/react';

interface TaxRefundSectionProps {
  onNavigate: (path: string) => void;
}

export const TaxRefundSection: React.FC<TaxRefundSectionProps> = ({ onNavigate }) => {
  const { user, addToast } = useAuth();
  const { orders } = useOrders();

  // User client orders
  const clientOrders = orders.filter(o => o.cliente_id === user?.id || !o.cliente_id);

  // User NIF state (default or updated)
  const [nif, setNif] = useState('004829102LA042');
  const [isEditingNif, setIsEditingNif] = useState(false);
  const [redeemed, setRedeemed] = useState(false);

  // Fiscal Calculations
  // Total Spent = sum of all order totals
  const totalSpent = clientOrders.reduce((sum, o) => sum + o.total, 0);

  // IVA rate = 14%
  // Estimated IVA Paid = totalSpent - (totalSpent / 1.14)
  const totalIvaPaid = Math.round(totalSpent - (totalSpent / 1.14));

  // Fiscal Cashback Incentive = 3% of Total Spent (or ~21.4% of total IVA)
  const taxCashbackRate = 0.03;
  const totalTaxRefundAccumulated = Math.round(totalSpent * taxCashbackRate);

  // Number of certified invoices with AGT validation
  const certifiedInvoicesCount = clientOrders.length;

  const handleSaveNif = (e: React.FormEvent) => {
    e.preventDefault();
    setIsEditingNif(false);
    addToast('success', 'NIF Fiscal Atualizado!', `O NIF ${nif} foi associado à sua conta ZUNGA. Todas as futuras faturas incluirão este NIF.`);
  };

  const handleRedeemTaxCredit = () => {
    if (totalTaxRefundAccumulated <= 0) {
      addToast('info', 'Sem Reembolso Pendente', 'Efetue compras com o seu NIF para acumular saldo de reembolso fiscal.');
      return;
    }
    setRedeemed(true);
    addToast(
      'success',
      'Reembolso Fiscal Convertido!',
      `O valor de ${totalTaxRefundAccumulated.toLocaleString('pt-AO')} Kz foi creditado na sua Carteira ZUNGA!`
    );
  };

  const handleDownloadAgtStatement = () => {
    addToast(
      'info',
      'Declaração AGT Gerada',
      'A descarregar a Declaração de Benefícios Fiscais e Resumo de IVA 2026 em formato PDF...'
    );
  };

  return (
    <div className="space-y-8">
      {/* Hero Banner: Recompensas Fiscais & IVA */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-900 border border-emerald-800/40 text-white p-6 sm:p-8 shadow-2xl">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-[#FF6B00]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-4 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Programa de Recompensas Fiscais AGT • ZUNGA Angola</span>
            </div>

            <div className="space-y-1">
              <h2 className="text-2xl sm:text-3xl font-black text-white">
                Reembolso & Crédito Fiscal IVA
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Ao solicitar a fatura certificada pela AGT com o seu NIF nas compras na plataforma ZUNGA, acumula até 3% de reembolso fiscal direto em carteira e deduções oficiais!
              </p>
            </div>

            {/* User NIF Box */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-[10px] font-bold uppercase text-slate-400">NIF do Consumidor Registado</div>
                <div className="text-sm font-black text-emerald-400 tracking-wider font-mono">
                  {nif || 'Não Registado'}
                </div>
              </div>

              {!isEditingNif ? (
                <button
                  onClick={() => setIsEditingNif(true)}
                  className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 transition-all"
                >
                  Alterar NIF
                </button>
              ) : (
                <form onSubmit={handleSaveNif} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={nif}
                    onChange={(e) => setNif(e.target.value.toUpperCase())}
                    placeholder="Introduza o NIF..."
                    className="px-3 py-1 rounded-xl bg-slate-900 border border-emerald-500 text-xs font-mono font-bold text-white w-36"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1 rounded-xl bg-emerald-500 text-white font-bold text-xs shadow-md"
                  >
                    Guardar
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Right: Tax Metrics Cards */}
          <div className="w-full lg:w-auto grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md text-center space-y-1">
              <div className="text-2xl font-black text-emerald-400">
                {totalTaxRefundAccumulated.toLocaleString('pt-AO')} Kz
              </div>
              <div className="text-[10px] uppercase font-bold text-slate-300">Reembolso IVA Ganho</div>
            </div>

            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md text-center space-y-1">
              <div className="text-2xl font-black text-amber-400">
                {totalIvaPaid.toLocaleString('pt-AO')} Kz
              </div>
              <div className="text-[10px] uppercase font-bold text-slate-300">Total IVA Pago (14%)</div>
            </div>

            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md text-center space-y-1 col-span-2 sm:col-span-1">
              <div className="text-2xl font-black text-cyan-300">{certifiedInvoicesCount}</div>
              <div className="text-[10px] uppercase font-bold text-slate-300">Faturas com NIF</div>
            </div>
          </div>
        </div>
      </div>

      {/* Claim / Redeem Action Panel */}
      <div className="p-6 rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 shadow-md flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Coins className="w-5 h-5 text-emerald-500" />
            <h3 className="text-base font-black text-slate-900 dark:text-white">
              Saldo de Reembolso Fiscal Disponível
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Converter o seu reembolso de IVA acumulado em saldo de compras ou descarregar extrato para IRS.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={handleDownloadAgtStatement}
            className="px-4 py-2.5 rounded-2xl font-bold text-xs bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 transition-all flex items-center gap-2"
          >
            <Download className="w-4 h-4 text-[#FF6B00]" />
            <span>Extrato Fiscal AGT (PDF)</span>
          </button>

          <button
            onClick={handleRedeemTaxCredit}
            disabled={redeemed}
            className={`px-5 py-2.5 rounded-2xl font-bold text-xs transition-all flex items-center gap-2 shadow-lg ${
              redeemed 
                ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30' 
                : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/30'
            }`}
          >
            <Wallet className="w-4 h-4" />
            <span>
              {redeemed 
                ? 'Reembolso Resgatado!' 
                : `Resgatar ${totalTaxRefundAccumulated.toLocaleString('pt-AO')} Kz`}
            </span>
          </button>
        </div>
      </div>

      {/* Educational Information Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <div className="p-2.5 rounded-2xl bg-orange-500/10 text-[#FF6B00] w-fit">
            <Receipt className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-sm text-slate-900 dark:text-white">Faturas Certificadas AGT</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Todas as compras na ZUNGA geram faturas com código QR único e assinatura digital nos termos da legislação fiscal de Angola.
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-500 w-fit">
            <Coins className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-sm text-slate-900 dark:text-white">Cashback Fiscal 3%</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Acumule 3% do valor total das suas faturas em saldo reutilizável para compras em qualquer loja do ecossistema ZUNGA.
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <div className="p-2.5 rounded-2xl bg-cyan-500/10 text-cyan-400 w-fit">
            <Building2 className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-sm text-slate-900 dark:text-white">Dedução de IVA para Empresas</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Empresas com NIF Coletivo podem abater a totalidade dos 14% de IVA no modelo de apuramento mensal junto da AGT.
          </p>
        </div>
      </div>

      {/* Certified Invoices Table */}
      <div className="bg-white dark:bg-[#1E293B] p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#FF6B00]" />
              <span>Histórico de Faturas & Reembolso por Encomenda</span>
            </h3>
            <p className="text-xs text-slate-500">
              Consulte a discriminação de IVA (14%) e o benefício fiscal gerado em cada compra
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                <th className="pb-3">Nº Fatura / Encomenda</th>
                <th className="pb-3">Data</th>
                <th className="pb-3">NIF do Cliente</th>
                <th className="pb-3 text-right">Total Fatura</th>
                <th className="pb-3 text-right">IVA Pago (14%)</th>
                <th className="pb-3 text-right">Reembolso (3%)</th>
                <th className="pb-3 text-center">Estado AGT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {clientOrders.map((ord) => {
                const ivaOrder = Math.round(ord.total - (ord.total / 1.14));
                const refundOrder = Math.round(ord.total * taxCashbackRate);

                return (
                  <tr key={ord.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 font-bold text-slate-900 dark:text-white font-mono">
                      {ord.numero}
                    </td>
                    <td className="py-3.5 text-slate-500">
                      {new Date(ord.created_at).toLocaleDateString('pt-AO')}
                    </td>
                    <td className="py-3.5 font-mono text-slate-600 dark:text-slate-300">
                      {nif}
                    </td>
                    <td className="py-3.5 text-right font-black text-slate-900 dark:text-white">
                      {ord.total.toLocaleString('pt-AO')} Kz
                    </td>
                    <td className="py-3.5 text-right font-bold text-amber-500">
                      {ivaOrder.toLocaleString('pt-AO')} Kz
                    </td>
                    <td className="py-3.5 text-right font-black text-emerald-500">
                      +{refundOrder.toLocaleString('pt-AO')} Kz
                    </td>
                    <td className="py-3.5 text-center">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-[10px] border border-emerald-500/20">
                        <CheckCircle2 className="w-3 h-3" /> Validada AGT
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
