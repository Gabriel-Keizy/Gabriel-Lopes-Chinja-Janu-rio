import React, { useState } from 'react';
import { useOfflineCache } from '../../hooks/useOfflineCache';
import { useCatalog } from '../../context/CatalogContext';
import { useOrders } from '../../context/OrderContext';
import { 
  Wifi, 
  WifiOff, 
  Database, 
  RefreshCw, 
  Trash2, 
  CheckCircle2, 
  HardDrive, 
  Package, 
  ShoppingBag, 
  Sparkles,
  AlertCircle
} from 'lucide-react';

export const OfflineCacheBanner: React.FC = () => {
  const { products, categories, stores } = useCatalog();
  const { orders } = useOrders();

  const { 
    isOnline, 
    isSyncing, 
    cacheStats, 
    syncToIndexedDB, 
    clearCache 
  } = useOfflineCache(products, categories, stores, orders);

  const [expanded, setExpanded] = useState(false);

  const formatLastSync = (isoString: string | null) => {
    if (!isoString) return 'Nunca sincronizado';
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' ' + date.toLocaleDateString('pt-AO');
    } catch (e) {
      return isoString;
    }
  };

  return (
    <div className={`rounded-2xl border transition-all overflow-hidden ${
      !isOnline 
        ? 'bg-amber-500/10 dark:bg-amber-950/40 border-amber-500/40 text-amber-900 dark:text-amber-200' 
        : 'bg-slate-900 text-white border-slate-800'
    }`}>
      {/* Banner Strip Header */}
      <div className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl ${
            !isOnline 
              ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/30' 
              : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
          }`}>
            {!isOnline ? <WifiOff className="w-5 h-5" /> : <Wifi className="w-5 h-5" />}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-xs uppercase tracking-wider">
                {!isOnline ? 'Modo Offline Ativo' : 'Modo Online com Cache IndexedDB'}
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                !isOnline 
                  ? 'bg-amber-500 text-white' 
                  : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              }`}>
                {!isOnline ? 'IndexedDB Local' : 'Cache Atualizado'}
              </span>
            </div>

            <p className="text-xs text-slate-300 dark:text-amber-300/80 mt-0.5">
              {!isOnline
                ? 'Sem ligação à internet. Pode consultar todo o catálogo e histórico de pedidos em cache local.'
                : 'Os seus dados do catálogo e encomendas estão guardados no IndexedDB do navegador para acesso instantâneo offline.'}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          {isOnline && (
            <button
              onClick={() => syncToIndexedDB()}
              disabled={isSyncing}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all flex items-center gap-1.5 shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-[#FF6B00]' : ''}`} />
              <span>{isSyncing ? 'A guardar...' : 'Sincronizar Cache'}</span>
            </button>
          )}

          <button
            onClick={() => setExpanded(!expanded)}
            className="px-3 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white transition-all flex items-center gap-1 shrink-0"
          >
            <Database className="w-3.5 h-3.5 text-[#FF6B00]" />
            <span>{expanded ? 'Ocultar Detalhes' : 'Detalhes do Cache'}</span>
          </button>
        </div>
      </div>

      {/* Expanded Stats & Storage Details */}
      {expanded && (
        <div className="p-4 bg-black/20 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
            <div className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
              <Package className="w-3.5 h-3.5 text-[#FF6B00]" /> Produtos em Cache
            </div>
            <div className="text-lg font-black">{cacheStats.productsCount}</div>
            <div className="text-[10px] text-slate-400">IndexedDB ObjectStore</div>
          </div>

          <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
            <div className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
              <ShoppingBag className="w-3.5 h-3.5 text-emerald-400" /> Encomendas em Cache
            </div>
            <div className="text-lg font-black">{cacheStats.ordersCount}</div>
            <div className="text-[10px] text-slate-400">Histórico de Pedidos</div>
          </div>

          <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1 col-span-2 sm:col-span-2 flex flex-col justify-between">
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
                <HardDrive className="w-3.5 h-3.5 text-amber-400" /> Última Sincronização
              </div>
              <div className="text-xs font-bold mt-1 text-slate-200">
                {formatLastSync(cacheStats.lastSyncedAt)}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={clearCache}
                className="px-2.5 py-1 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-300 text-[10px] font-bold border border-red-500/30 transition-all flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" />
                <span>Limpar Cache IndexedDB</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
