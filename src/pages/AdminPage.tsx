import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Shield, 
  Users, 
  Store, 
  CheckCircle, 
  Ban, 
  Trash2, 
  Database, 
  AlertTriangle, 
  Search, 
  Filter, 
  Layers,
  BarChart3,
  Tag
} from 'lucide-react';
import { SupabaseSchemaModal } from '../components/sql/SupabaseSchemaModal';
import { EnterpriseSchemaExplorer } from '../components/sql/EnterpriseSchemaExplorer';
import { AdminCategoryManager } from '../components/admin/AdminCategoryManager';
import { SearchAnalyticsView } from '../components/admin/SearchAnalyticsView';
import { AdminOrderManager } from '../components/orders/AdminOrderManager';
import { ShoppingBag, Package, Truck, Clock } from 'lucide-react';
import { motion } from 'motion/react';

interface Props {
  onNavigate: (path: string) => void;
}

export const AdminPage: React.FC<Props> = ({ onNavigate }) => {
  const { allProfiles, adminUpdateProfileStatus, adminDeleteUser, addToast } = useAuth();
  const [activeTab, setActiveTab] = useState<'encomendas' | 'utilizadores' | 'categorias' | 'pesquisa_stats'>('encomendas');
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<'todos' | 'cliente' | 'vendedor' | 'admin'>('todos');
  const [schemaModalOpen, setSchemaModalOpen] = useState(false);
  const [enterpriseExplorerOpen, setEnterpriseExplorerOpen] = useState(false);

  // Store approval queue simulation
  const [pendingStores, setPendingStores] = useState([
    { id: 'st-101', nomeLoja: 'Moda Luanda Chic', proprietario: 'Carla Maria Mendes', email: 'carla.m@zunga.co.ao', data: '26/07/2026' },
    { id: 'st-102', nomeLoja: 'Tecnologia & Acessórios Talatona', proprietario: 'João Paulo Fernandes', email: 'joao.p@zunga.co.ao', data: '27/07/2026' }
  ]);

  const approveStore = (id: string, nomeLoja: string) => {
    setPendingStores(prev => prev.filter(s => s.id !== id));
    addToast('success', 'Loja Aprovada!', `A loja virtual "${nomeLoja}" foi ativada com sucesso no Marketplace ZUNGA.`);
  };

  const filteredProfiles = allProfiles.filter(p => {
    const matchesSearch = p.nome.toLowerCase().includes(searchTerm.toLowerCase()) || p.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'todos' || p.tipo === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Admin Hero Header */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-purple-950 via-slate-900 to-purple-950 text-white p-8 rounded-3xl border border-purple-800/50 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
      >
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-bold uppercase tracking-wider">
            <Shield className="w-3.5 h-3.5 text-purple-400" /> Painel de Administração ZUNGA
          </div>
          <h1 className="text-3xl font-black">
            Controlo Global do Marketplace
          </h1>
          <p className="text-xs text-slate-300 max-w-xl">
            Aprovação de lojas, gestão de utilizadores e vendedores, controlo de categorias, estatísticas de pesquisa e monitorização do esquema Supabase.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            onClick={() => setEnterpriseExplorerOpen(true)}
            className="px-5 py-3 rounded-2xl font-bold text-xs bg-[#FF6B00] hover:bg-[#e05e00] text-white shadow-lg transition-colors flex items-center gap-2"
          >
            <Layers className="w-4 h-4" />
            Explorador 14 Tabelas ZUNGA
          </button>

          <button
            onClick={() => setSchemaModalOpen(true)}
            className="px-5 py-3 rounded-2xl font-bold text-xs bg-purple-600 hover:bg-purple-700 text-white shadow-lg transition-colors flex items-center gap-2"
          >
            <Database className="w-4 h-4" />
            Ver Esquema Supabase RLS
          </button>
        </div>
      </motion.div>

      {/* Admin Navigation Tabs */}
      <div className="flex items-center gap-2 bg-slate-200/80 dark:bg-slate-800/80 p-1.5 rounded-2xl border border-slate-300 dark:border-slate-700 max-w-fit overflow-x-auto">
        <button
          onClick={() => setActiveTab('encomendas')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'encomendas'
              ? 'bg-white dark:bg-slate-900 text-[#FF6B00] shadow-md'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Gestão Global de Encomendas</span>
        </button>

        <button
          onClick={() => setActiveTab('utilizadores')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'utilizadores'
              ? 'bg-white dark:bg-slate-900 text-[#FF6B00] shadow-md'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Utilizadores & Lojas</span>
        </button>

        <button
          onClick={() => setActiveTab('categorias')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'categorias'
              ? 'bg-white dark:bg-slate-900 text-[#FF6B00] shadow-md'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Tag className="w-4 h-4" />
          <span>Gestão de Categorias</span>
        </button>

        <button
          onClick={() => setActiveTab('pesquisa_stats')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'pesquisa_stats'
              ? 'bg-white dark:bg-slate-900 text-[#FF6B00] shadow-md'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Estatísticas de Pesquisa & Tendências</span>
        </button>
      </div>

      {/* Tab 0: Encomendas Globais */}
      {activeTab === 'encomendas' && (
        <AdminOrderManager onNavigate={onNavigate} />
      )}

      {/* Tab 1: Utilizadores & Lojas */}
      {activeTab === 'utilizadores' && (
        <div className="space-y-8 animate-in fade-in">
          {/* Overview Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-[#1E293B] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-xs text-slate-400 font-bold uppercase">Total Utilizadores</div>
              <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">{allProfiles.length}</div>
            </div>
            <div className="bg-white dark:bg-[#1E293B] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-xs text-slate-400 font-bold uppercase">Clientes</div>
              <div className="text-2xl font-black text-blue-600 mt-1">{allProfiles.filter(p => p.tipo === 'cliente').length}</div>
            </div>
            <div className="bg-white dark:bg-[#1E293B] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-xs text-slate-400 font-bold uppercase">Vendedores</div>
              <div className="text-2xl font-black text-orange-500 mt-1">{allProfiles.filter(p => p.tipo === 'vendedor').length}</div>
            </div>
            <div className="bg-white dark:bg-[#1E293B] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-xs text-slate-400 font-bold uppercase">Lojas Pendentes</div>
              <div className="text-2xl font-black text-amber-500 mt-1">{pendingStores.length}</div>
            </div>
          </div>

          {/* Pending Store Approvals Section */}
          {pendingStores.length > 0 && (
            <div className="bg-amber-500/10 border border-amber-500/30 p-6 rounded-3xl space-y-4">
              <h2 className="font-bold text-sm text-amber-900 dark:text-amber-200 flex items-center gap-2">
                <Store className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                Aprovação de Lojas de Vendedores Pendentes ({pendingStores.length})
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pendingStores.map((st) => (
                  <div key={st.id} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white text-sm">{st.nomeLoja}</div>
                      <div className="text-slate-500 dark:text-slate-400">Proprietário: {st.proprietario} ({st.email})</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">Solicitado em: {st.data}</div>
                    </div>

                    <button
                      onClick={() => approveStore(st.id, st.nomeLoja)}
                      className="px-3.5 py-2 rounded-xl font-bold bg-emerald-600 text-white hover:bg-emerald-700 text-xs shrink-0"
                    >
                      Aprovar Loja
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* User Management Table */}
          <div className="bg-white dark:bg-[#1E293B] p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#FF6B00]" />
                  Gestão de Perfis & Permissões
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Alterar estado das contas (Ativo / Bloqueado) ou eliminar utilizadores
                </p>
              </div>

              {/* Search and Filters */}
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-60">
                  <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Pesquisar utilizador..."
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                  />
                </div>

                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value as any)}
                  className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
                >
                  <option value="todos">Todos os Perfis</option>
                  <option value="cliente">Apenas Clientes</option>
                  <option value="vendedor">Apenas Vendedores</option>
                  <option value="admin">Administradores</option>
                </select>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 uppercase font-bold text-[10px]">
                  <tr>
                    <th className="p-3.5 rounded-l-xl">Utilizador</th>
                    <th className="p-3.5">Contacto</th>
                    <th className="p-3.5">Tipo de Conta</th>
                    <th className="p-3.5">Estado</th>
                    <th className="p-3.5 rounded-r-xl text-right">Ações de Admin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {filteredProfiles.map((prof) => (
                    <tr key={prof.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                      <td className="p-3.5">
                        <div className="flex items-center gap-3">
                          <img src={prof.foto} alt={prof.nome} className="w-9 h-9 rounded-xl object-cover" />
                          <div>
                            <div className="font-bold text-slate-900 dark:text-white">{prof.nome}</div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">{prof.email}</div>
                          </div>
                        </div>
                      </td>

                      <td className="p-3.5 text-slate-600 dark:text-slate-300 font-mono">
                        {prof.telefone || 'N/A'}
                      </td>

                      <td className="p-3.5">
                        <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                          prof.tipo === 'cliente'
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                            : prof.tipo === 'vendedor'
                            ? 'bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300'
                            : 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300'
                        }`}>
                          {prof.tipo}
                        </span>
                      </td>

                      <td className="p-3.5">
                        <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] capitalize ${
                          prof.estado === 'ativo'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                        }`}>
                          {prof.estado}
                        </span>
                      </td>

                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {prof.estado === 'ativo' ? (
                            <button
                              onClick={() => adminUpdateProfileStatus(prof.id, 'bloqueado')}
                              className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40"
                              title="Bloquear Conta"
                            >
                              <Ban className="w-4 h-4" />
                            </button>
                          ) : (
                            <button
                              onClick={() => adminUpdateProfileStatus(prof.id, 'ativo')}
                              className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                              title="Ativar Conta"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                          )}

                          <button
                            onClick={() => adminDeleteUser(prof.id)}
                            className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                            title="Eliminar Perfil"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Admin Category Manager */}
      {activeTab === 'categorias' && (
        <div className="animate-in fade-in">
          <AdminCategoryManager />
        </div>
      )}

      {/* Tab 3: Search Analytics */}
      {activeTab === 'pesquisa_stats' && (
        <div className="animate-in fade-in">
          <SearchAnalyticsView />
        </div>
      )}

      {/* Supabase Schema Modal */}
      <SupabaseSchemaModal
        isOpen={schemaModalOpen}
        onClose={() => setSchemaModalOpen(false)}
      />

      {/* Enterprise 14-Table ZUNGA Schema Explorer */}
      <EnterpriseSchemaExplorer
        isOpen={enterpriseExplorerOpen}
        onClose={() => setEnterpriseExplorerOpen(false)}
      />
    </div>
  );
};
