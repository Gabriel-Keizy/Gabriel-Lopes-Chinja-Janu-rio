import { Product, Category, Store } from '../types/catalog';
import { Order } from '../types/order';

const DB_NAME = 'ZungaOfflineCache_v1';
const DB_VERSION = 1;

export interface OfflineCacheStats {
  productsCount: number;
  categoriesCount: number;
  storesCount: number;
  ordersCount: number;
  lastSyncedAt: string | null;
}

export class IndexedDBStorage {
  private db: IDBDatabase | null = null;

  private async getDB(): Promise<IDBDatabase> {
    if (this.db) return this.db;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = (event) => {
        console.error('IndexedDB error:', request.error);
        reject(request.error);
      };

      request.onsuccess = (event) => {
        this.db = request.result;
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = request.result;

        // Create Object Stores if they don't exist
        if (!db.objectStoreNames.contains('products')) {
          const productStore = db.createObjectStore('products', { keyPath: 'id' });
          productStore.createIndex('slug', 'slug', { unique: true });
          productStore.createIndex('categoria_id', 'categoria_id', { unique: false });
        }

        if (!db.objectStoreNames.contains('categories')) {
          db.createObjectStore('categories', { keyPath: 'id' });
        }

        if (!db.objectStoreNames.contains('stores')) {
          db.createObjectStore('stores', { keyPath: 'id' });
        }

        if (!db.objectStoreNames.contains('orders')) {
          const orderStore = db.createObjectStore('orders', { keyPath: 'id' });
          orderStore.createIndex('cliente_id', 'cliente_id', { unique: false });
          orderStore.createIndex('numero_encomenda', 'numero_encomenda', { unique: true });
        }

        if (!db.objectStoreNames.contains('metadata')) {
          db.createObjectStore('metadata', { keyPath: 'key' });
        }
      };
    });
  }

  // --- CATALOG CACHING ---
  async cacheCatalog(products: Product[], categories: Category[], stores: Store[]): Promise<void> {
    try {
      const db = await this.getDB();

      // Products
      const txProducts = db.transaction('products', 'readwrite');
      const storeProducts = txProducts.objectStore('products');
      storeProducts.clear();
      products.forEach(p => storeProducts.put(p));

      // Categories
      const txCategories = db.transaction('categories', 'readwrite');
      const storeCategories = txCategories.objectStore('categories');
      storeCategories.clear();
      categories.forEach(c => storeCategories.put(c));

      // Stores
      const txStores = db.transaction('stores', 'readwrite');
      const storeStores = txStores.objectStore('stores');
      storeStores.clear();
      stores.forEach(s => storeStores.put(s));

      // Metadata Sync Timestamp
      const txMeta = db.transaction('metadata', 'readwrite');
      const storeMeta = txMeta.objectStore('metadata');
      storeMeta.put({ key: 'last_synced_at', value: new Date().toISOString() });

      console.log('IndexedDB: Catalog cached successfully', { products: products.length, stores: stores.length });
    } catch (err) {
      console.error('Failed to cache catalog in IndexedDB', err);
    }
  }

  async getCachedProducts(): Promise<Product[]> {
    try {
      const db = await this.getDB();
      return new Promise((resolve) => {
        const tx = db.transaction('products', 'readonly');
        const store = tx.objectStore('products');
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => resolve([]);
      });
    } catch (e) {
      return [];
    }
  }

  async getCachedCategories(): Promise<Category[]> {
    try {
      const db = await this.getDB();
      return new Promise((resolve) => {
        const tx = db.transaction('categories', 'readonly');
        const store = tx.objectStore('categories');
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => resolve([]);
      });
    } catch (e) {
      return [];
    }
  }

  async getCachedStores(): Promise<Store[]> {
    try {
      const db = await this.getDB();
      return new Promise((resolve) => {
        const tx = db.transaction('stores', 'readonly');
        const store = tx.objectStore('stores');
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => resolve([]);
      });
    } catch (e) {
      return [];
    }
  }

  // --- ORDERS CACHING ---
  async cacheOrders(orders: Order[]): Promise<void> {
    try {
      const db = await this.getDB();
      const tx = db.transaction('orders', 'readwrite');
      const store = tx.objectStore('orders');
      store.clear();
      orders.forEach(o => store.put(o));

      const txMeta = db.transaction('metadata', 'readwrite');
      txMeta.objectStore('metadata').put({ key: 'orders_last_synced_at', value: new Date().toISOString() });

      console.log('IndexedDB: Orders cached successfully', orders.length);
    } catch (err) {
      console.error('Failed to cache orders in IndexedDB', err);
    }
  }

  async getCachedOrders(): Promise<Order[]> {
    try {
      const db = await this.getDB();
      return new Promise((resolve) => {
        const tx = db.transaction('orders', 'readonly');
        const store = tx.objectStore('orders');
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => resolve([]);
      });
    } catch (e) {
      return [];
    }
  }

  // --- STATS & METADATA ---
  async getCacheStats(): Promise<OfflineCacheStats> {
    try {
      const db = await this.getDB();

      const countStore = (name: string): Promise<number> => {
        return new Promise((resolve) => {
          const tx = db.transaction(name, 'readonly');
          const request = tx.objectStore(name).count();
          request.onsuccess = () => resolve(request.result || 0);
          request.onerror = () => resolve(0);
        });
      };

      const getMeta = (key: string): Promise<string | null> => {
        return new Promise((resolve) => {
          const tx = db.transaction('metadata', 'readonly');
          const request = tx.objectStore('metadata').get(key);
          request.onsuccess = () => resolve(request.result ? request.result.value : null);
          request.onerror = () => resolve(null);
        });
      };

      const [productsCount, categoriesCount, storesCount, ordersCount, lastSyncedAt] = await Promise.all([
        countStore('products'),
        countStore('categories'),
        countStore('stores'),
        countStore('orders'),
        getMeta('last_synced_at')
      ]);

      return {
        productsCount,
        categoriesCount,
        storesCount,
        ordersCount,
        lastSyncedAt
      };
    } catch (e) {
      return {
        productsCount: 0,
        categoriesCount: 0,
        storesCount: 0,
        ordersCount: 0,
        lastSyncedAt: null
      };
    }
  }

  async clearAllCache(): Promise<void> {
    try {
      const db = await this.getDB();
      const stores = ['products', 'categories', 'stores', 'orders', 'metadata'];
      stores.forEach(s => {
        const tx = db.transaction(s, 'readwrite');
        tx.objectStore(s).clear();
      });
      console.log('IndexedDB: Cache cleared');
    } catch (e) {
      console.error('Failed to clear IndexedDB cache', e);
    }
  }
}

export const offlineDB = new IndexedDBStorage();
