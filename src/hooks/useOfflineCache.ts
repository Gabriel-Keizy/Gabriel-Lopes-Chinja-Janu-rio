import { useState, useEffect, useCallback } from 'react';
import { offlineDB, OfflineCacheStats } from '../utils/indexedDBStorage';
import { Product, Category, Store } from '../types/catalog';
import { Order } from '../types/order';

export function useOfflineCache(
  liveProducts?: Product[],
  liveCategories?: Category[],
  liveStores?: Store[],
  liveOrders?: Order[]
) {
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [cacheStats, setCacheStats] = useState<OfflineCacheStats>({
    productsCount: 0,
    categoriesCount: 0,
    storesCount: 0,
    ordersCount: 0,
    lastSyncedAt: null,
  });

  const [cachedProducts, setCachedProducts] = useState<Product[]>([]);
  const [cachedOrders, setCachedOrders] = useState<Order[]>([]);

  // Function to sync current live memory data into IndexedDB
  const syncToIndexedDB = useCallback(async () => {
    if (!navigator.onLine) return; // Only sync when online

    setIsSyncing(true);
    try {
      if (liveProducts && liveCategories && liveStores) {
        await offlineDB.cacheCatalog(liveProducts, liveCategories, liveStores);
      }
      if (liveOrders) {
        await offlineDB.cacheOrders(liveOrders);
      }

      const stats = await offlineDB.getCacheStats();
      setCacheStats(stats);
    } catch (e) {
      console.error('Failed to sync data to IndexedDB:', e);
    } finally {
      setIsSyncing(false);
    }
  }, [liveProducts, liveCategories, liveStores, liveOrders]);

  // Function to load cached data from IndexedDB
  const loadCachedData = useCallback(async () => {
    const [prods, ords, stats] = await Promise.all([
      offlineDB.getCachedProducts(),
      offlineDB.getCachedOrders(),
      offlineDB.getCacheStats(),
    ]);

    setCachedProducts(prods);
    setCachedOrders(ords);
    setCacheStats(stats);
  }, []);

  // Listen to online / offline network status
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      syncToIndexedDB();
    };

    const handleOffline = () => {
      setIsOnline(false);
      loadCachedData();
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial load
    loadCachedData();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [syncToIndexedDB, loadCachedData]);

  // Sync to IndexedDB whenever live data changes and user is online
  useEffect(() => {
    if (isOnline && (liveProducts?.length || liveOrders?.length)) {
      const timer = setTimeout(() => {
        syncToIndexedDB();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [isOnline, liveProducts, liveCategories, liveStores, liveOrders, syncToIndexedDB]);

  return {
    isOnline,
    isSyncing,
    cacheStats,
    cachedProducts,
    cachedOrders,
    syncToIndexedDB,
    loadCachedData,
    clearCache: async () => {
      await offlineDB.clearAllCache();
      await loadCachedData();
    },
  };
}
