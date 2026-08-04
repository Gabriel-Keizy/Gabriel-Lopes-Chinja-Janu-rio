import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  Mail, 
  Send, 
  Users, 
  Plus, 
  Sparkles, 
  Clock, 
  CheckCircle2, 
  BarChart2, 
  FileText, 
  TrendingUp, 
  MousePointer, 
  Eye, 
  Tag, 
  Search, 
  Trash2, 
  Copy, 
  Filter, 
  AlertCircle,
  Play,
  Check
} from 'lucide-react';

export interface EmailCampaign {
  id: string;
  titulo: string;
  assunto: string;
  conteudo: string;
  segmento: 'todos' | 'frequentes' | 'inativos' | 'vip';
  status: 'rascunho' | 'agendado' | 'enviado';
  dataEnvio: string;
  destinatariosCount: number;
  taxaAbertura?: string;
  taxaClique?: string;
  cupomDesconto?: string;
}

export interface CustomerSubscriber {
  id: string;
  nome: string;
  email: string;
  totalComprasKz: number;
  segmento: 'frequentes' | 'vip' | 'inativos' | 'geral';
  dataInscricao: string;
}

const DEFAULT_CAMPAIGNS: EmailCampaign[] = [
  {
    id: 'camp-1',
    titulo: 'Promoção Fim de Mês Luanda',
    assunto: '🔥 20% de Desconto em Toda a Loja neste Fim de Semana!',
    conteudo: 'Olá! Temos novidades imperdíveis na nossa loja no ZUNGA Marketplace. Utilize o cupom ZUNGA20 no checkout e ganhe 20% de desconto em qualquer encomenda.',
    segmento: 'todos',
    status: 'enviado',
    dataEnvio: '2026-07-28',
    destinatariosCount: 420,
    taxaAbertura: '64.2%',
    taxaClique: '21.5%',
    cupomDesconto: 'ZUNGA20'
  },
  {
    id: 'camp-2',
    titulo: 'Lançamento Novos Produtos Eletrónicos',
    assunto: '⚡ Chegaram os novos acessórios originais à nossa loja!',
    conteudo: 'Veja os novos auscultadores sem fios e carregadores rápidos disponíveis com entrega em 24h para Luanda e Benguela.',
    segmento: 'vip',
    status: 'enviado',
    dataEnvio: '2026-07-15',
    destinatariosCount: 85,
    taxaAbertura: '81.0%',
    taxaClique: '38.2%'
  },
  {
    id: 'camp-3',
    titulo: 'Oferta Especial Clientes VIP',
    assunto: '👑 Agradecimento Especial: Portes Grátis na sua próxima compra',
    conteudo: 'Pela sua fidelidade como cliente VIP ZUNGA, oferecemos frete totalmente grátis para qualquer província de Angola.',
    segmento: 'vip',
    status: 'agendado',
    dataEnvio: '2026-08-10',
    destinatariosCount: 92
  }
];

const DEFAULT_SUBSCRIBERS: CustomerSubscriber[] = [
  { id: 'sub-1', nome: 'Mateus Manuel', email: 'mateus.m@gmail.com', totalComprasKz: 185000, segmento: 'vip', dataInscricao: '2026-01-12' },
  { id: 'sub-2', nome: 'Ana Paula Costa', email: 'ana.costa@hotmail.com', totalComprasKz: 92000, segmento: 'frequentes', dataInscricao: '2026-03-05' },
  { id: 'sub-3', nome: 'Carlos Eduardo', email: 'carlos.edu@netangola.ao', totalComprasKz: 24000, segmento: 'geral', dataInscricao: '2026-05-20' },
  { id: 'sub-4', nome: 'Esperança Gomes', email: 'esperanca.g@gmail.com', totalComprasKz: 310000, segmento: 'vip', dataInscricao: '2025-11-01' },
  { id: 'sub-5', nome: 'João Baptista', email: 'j.baptista@outlook.com', totalComprasKz: 8500, segmento: 'inativos', dataInscricao: '2026-02-14' }
];

export const VendorEmailCampaignManager: React.FC = () => {
  const { user, addToast } = useAuth();
  const storageKey = user ? `zunga_vendor_campaigns_${user.id}` : 'zunga_vendor_campaigns_guest';

  const [campaigns, setCampaigns] = useState<EmailCampaign[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading campaigns', e);
    }
    return DEFAULT_CAMPAIGNS;
  });

  const [subscribers, setSubscribers] = useState<CustomerSubscriber[]>(DEFAULT_SUBSCRIBERS);
  const [activeSubTab, setActiveSubTab] = useState<'campanhas' | 'clientes'>('campanhas');

  // Modal / Creation state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formTitulo, setFormTitulo] = useState('');
  const [formAssunto, setFormAssunto] = useState('');
  const [formConteudo, setFormConteudo] = useState('');
  const [formSegmento, setFormSegmento] = useState<'todos' | 'frequentes' | 'inativos' | 'vip'>('todos');
  const [formCupom, setFormCupom] = useState('');
  const [isSending, setIsSending] = useState(false);

  const saveCampaigns = (updated: EmailCampaign[]) => {
    setCampaigns(updated);
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch (e) {
      console.error('Error saving campaigns', e);
    }
  };

  const handleSendCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitulo.trim() || !formAssunto.trim() || !formConteudo.trim()) {
      addToast('error', 'Preencha os Campos', 'Título, assunto e mensagem do email são obrigatórios.');
      return;
    }

    setIsSending(true);

    // Estimate recipients based on segment
    const recipients = formSegmento === 'todos' 
      ? 450 
      : formSegmento === 'vip' 
      ? 95 
      : formSegmento === 'frequentes' 
      ? 180 
      : 120;

    setTimeout(() => {
      const newCampaign: EmailCampaign = {
        id: `camp-${Date.now()}`,
        titulo: formTitulo,
        assunto: formAssunto,
        conteudo: formConteudo,
        segmento: formSegmento,
        status: 'enviado',
        dataEnvio: new Date().toISOString().split('T')[0],
        destinatariosCount: recipients,
        taxaAbertura: '72.4%',
        taxaClique: '28.1%',
        cupomDesconto: formCupom.trim() || undefined
      };

      const updated = [newCampaign, ...campaigns];
      saveCampaigns(updated);
      setIsSending(false);
      setShowCreateModal(false);
      
      // Reset form
      setFormTitulo('');
      setFormAssunto('');
      setFormConteudo('');
      setFormCupom('');

      addToast('success', 'Campanha de Email Enviada!', `Newsletter enviada com sucesso para ${recipients} clientes do ZUNGA.`);
    }, 1200);
  };

  const handleDeleteCampaign = (id: string) => {
    if (window.confirm('Tem certeza que deseja eliminar esta campanha de email?')) {
      const updated = campaigns.filter(c => c.id !== id);
      saveCampaigns(updated);
      addToast('info', 'Campanha Eliminada', 'A campanha foi removida do registo.');
    }
  };

  // Aggregated stats
  const totalSent = campaigns.filter(c => c.status === 'enviado').reduce((sum, c) => sum + c.destinatariosCount, 0);

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-purple-950 text-white p-6 sm:p-8 rounded-3xl border border-purple-900/40 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-bold border border-purple-500/30">
            <Mail className="w-3.5 h-3.5" />
            <span>Email Marketing & Newsletters ZUNGA</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-white">
            Gestão de Campanhas de Clientes
          </h2>

          <p className="text-xs text-slate-300 leading-relaxed">
            Fidelize os seus compradores no ZUNGA Marketplace! Envie newsletters com novidades de produtos, cupons de desconto exclusivos e ofertas especiais diretamente para o email dos seus clientes.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-5 py-3 rounded-2xl font-bold text-xs bg-[#FF6B00] hover:bg-[#e05e00] text-white shadow-lg shadow-[#FF6B00]/30 transition-all flex items-center gap-2 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Criar Nova Campanha</span>
        </button>
      </div>

      {/* Quick KPI Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
            <Mail className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-400">Emails Enviados</div>
            <div className="text-xl font-black text-slate-900 dark:text-white">{totalSent.toLocaleString('pt-AO')}</div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-500">
            <Eye className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-400">Taxa Média de Abertura</div>
            <div className="text-xl font-black text-emerald-600 dark:text-emerald-400">72.6%</div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-blue-500/10 text-blue-500">
            <MousePointer className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-400">Taxa Média de Cliques</div>
            <div className="text-xl font-black text-blue-600 dark:text-blue-400">29.9%</div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-orange-500/10 text-[#FF6B00]">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-400">Base de Clientes Subscritos</div>
            <div className="text-xl font-black text-slate-900 dark:text-white">450 Clientes</div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <button
          onClick={() => setActiveSubTab('campanhas')}
          className={`px-4 py-2 rounded-xl font-bold text-xs transition-all flex items-center gap-2 ${
            activeSubTab === 'campanhas'
              ? 'bg-[#FF6B00] text-white shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Mail className="w-4 h-4" />
          <span>Histórico de Campanhas</span>
        </button>

        <button
          onClick={() => setActiveSubTab('clientes')}
          className={`px-4 py-2 rounded-xl font-bold text-xs transition-all flex items-center gap-2 ${
            activeSubTab === 'clientes'
              ? 'bg-[#FF6B00] text-white shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Lista de Clientes & Segmentos</span>
        </button>
      </div>

      {/* Tab Content: List of Campaigns */}
      {activeSubTab === 'campanhas' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {campaigns.map((camp) => (
              <div
                key={camp.id}
                className="p-6 rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 shadow-md flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${
                      camp.status === 'enviado'
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                        : camp.status === 'agendado'
                        ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20'
                        : 'bg-slate-100 text-slate-500 border-slate-200'
                    }`}>
                      {camp.status === 'enviado' ? 'Enviado' : camp.status === 'agendado' ? 'Agendado' : 'Rascunho'}
                    </span>

                    <span className="text-[11px] text-slate-400 font-medium">
                      {camp.dataEnvio}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">{camp.titulo}</h3>
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-1 line-clamp-1 italic">
                      "{camp.assunto}"
                    </p>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                    {camp.conteudo}
                  </p>

                  {camp.cupomDesconto && (
                    <div className="p-2 rounded-xl bg-orange-500/10 text-[#FF6B00] border border-orange-500/20 text-xs font-mono font-bold flex items-center justify-between">
                      <span>Cupom Incluído:</span>
                      <span className="bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-orange-500/30">{camp.cupomDesconto}</span>
                    </div>
                  )}
                </div>

                {/* Campaign Analytics Bottom Footer */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3 text-xs">
                  <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                    <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                      <div className="text-slate-400 font-medium">Enviados</div>
                      <div className="font-bold text-slate-900 dark:text-white">{camp.destinatariosCount}</div>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                      <div className="text-slate-400 font-medium">Aberturas</div>
                      <div className="font-bold text-emerald-600 dark:text-emerald-400">{camp.taxaAbertura || '-'}</div>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                      <div className="text-slate-400 font-medium">Cliques</div>
                      <div className="font-bold text-blue-500">{camp.taxaClique || '-'}</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end">
                    <button
                      onClick={() => handleDeleteCampaign(camp.id)}
                      className="text-xs font-bold text-slate-400 hover:text-red-500 transition-all flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Eliminar</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab Content: Customer Subscriber List */}
      {activeSubTab === 'clientes' && (
        <div className="bg-white dark:bg-[#1E293B] p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-black text-base text-slate-900 dark:text-white">
                Lista de Contactos & Segmentação de Clientes
              </h3>
              <p className="text-xs text-slate-500">
                Clientes que compraram na sua loja e autorizaram o envio de promoções.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                  <th className="pb-3">Cliente</th>
                  <th className="pb-3">Email</th>
                  <th className="pb-3 text-right">Total em Compras</th>
                  <th className="pb-3 text-center">Segmento</th>
                  <th className="pb-3 text-right">Data de Registo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {subscribers.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 font-bold text-slate-900 dark:text-white">{sub.nome}</td>
                    <td className="py-3 text-slate-500 font-mono">{sub.email}</td>
                    <td className="py-3 text-right font-black text-[#FF6B00]">{sub.totalComprasKz.toLocaleString('pt-AO')} Kz</td>
                    <td className="py-3 text-center">
                      <span className={`px-2.5 py-0.5 rounded-full font-extrabold text-[10px] uppercase ${
                        sub.segmento === 'vip' 
                          ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20' 
                          : sub.segmento === 'frequentes'
                          ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800'
                      }`}>
                        {sub.segmento}
                      </span>
                    </td>
                    <td className="py-3 text-right text-slate-400">{sub.dataInscricao}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal to Create New Email Campaign */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Mail className="w-5 h-5 text-[#FF6B00]" />
                <span>Nova Campanha de Newsletter</span>
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSendCampaign} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Título Interno da Campanha
                </label>
                <input
                  type="text"
                  required
                  value={formTitulo}
                  onChange={(e) => setFormTitulo(e.target.value)}
                  placeholder="Ex: Promoção Luanda 20% Off"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Assunto do Email (O que o cliente vê na caixa de entrada)
                </label>
                <input
                  type="text"
                  required
                  value={formAssunto}
                  onChange={(e) => setFormAssunto(e.target.value)}
                  placeholder="Ex: 🔥 Chegaram novidades com desconto no ZUNGA!"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Segmento Alvo</label>
                  <select
                    value={formSegmento}
                    onChange={(e) => setFormSegmento(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold"
                  >
                    <option value="todos">Todos os Clientes (450)</option>
                    <option value="vip">Apenas Clientes VIP (95)</option>
                    <option value="frequentes">Compradores Frequentes (180)</option>
                    <option value="inativos">Re-engajar Inativos (120)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Cupom Opcional</label>
                  <input
                    type="text"
                    value={formCupom}
                    onChange={(e) => setFormCupom(e.target.value)}
                    placeholder="Ex: ZUNGA10"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono font-bold uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Mensagem / Conteúdo da Newsletter
                </label>
                <textarea
                  rows={4}
                  required
                  value={formConteudo}
                  onChange={(e) => setFormConteudo(e.target.value)}
                  placeholder="Escreva a mensagem promocional para os seus clientes em Angola..."
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-normal leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold text-slate-600 dark:text-slate-300"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={isSending}
                  className="px-5 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold shadow-lg shadow-[#FF6B00]/20 flex items-center gap-2 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSending ? 'A enviar...' : 'Disparar Email Agora'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
