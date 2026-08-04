import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { 
  Category, 
  Product, 
  Store, 
  SearchFilterState, 
  SearchHistoryItem, 
  SearchTrend, 
  SearchAnalyticsStats 
} from '../types/catalog';
import { INITIAL_CATEGORIES, INITIAL_STORES, INITIAL_PRODUCTS, INITIAL_SEARCH_TRENDS } from '../data/mockCatalog';

interface CatalogContextType {
  categories: Category[];
  stores: Store[];
  products: Product[];
  searchHistory: SearchHistoryItem[];
  searchTrends: SearchTrend[];
  analytics: SearchAnalyticsStats;
  
  // Category Actions (Admin)
  addCategory: (category: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  toggleCategoryStatus: (id: string) => void;
  reorderCategories: (orderedIds: string[]) => void;
  
  // Search Actions
  recordSearchQuery: (term: string, resultCount?: number) => void;
  clearSearchHistory: () => void;
  removeSearchHistoryItem: (id: string) => void;
  recordCategoryVisit: (categoryId: string) => void;
  
  // Store Actions & Queries
  updateStoreProfile: (storeId: string, updates: Partial<Store>) => void;
  toggleStoreFeaturedProduct: (storeId: string, productId: string) => void;
  getStoreProducts: (storeId: string) => Product[];

  // Queries
  getFilteredProducts: (filters: SearchFilterState) => { products: Product[]; totalCount: number };
  getCategoryBySlug: (slug: string) => Category | undefined;
  getProductBySlug: (slug: string) => Product | undefined;
  getStoreBySlug: (slug: string) => Store | undefined;
}

const CatalogContext = createContext<CatalogContextType | undefined>(undefined);

const LOCAL_STORAGE_KEYS = {
  CATEGORIES: 'zunga_catalog_categories_v1',
  STORES: 'zunga_catalog_stores_v1',
  SEARCH_HISTORY: 'zunga_search_history_v1',
  SEARCH_TRENDS: 'zunga_search_trends_v1',
  CATEGORY_VISITS: 'zunga_category_visits_v1'
};

export const CatalogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. Load or Initialize Categories
  const [categories, setCategories] = useState<Category[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.CATEGORIES);
      return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
    } catch (e) {
      return INITIAL_CATEGORIES;
    }
  });

  // Stores & Products (Mock DB)
  const [stores, setStores] = useState<Store[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.STORES);
      return saved ? JSON.parse(saved) : INITIAL_STORES;
    } catch (e) {
      return INITIAL_STORES;
    }
  });

  const [products] = useState<Product[]>(INITIAL_PRODUCTS);

  // 2. Search History State
  const [searchHistory, setSearchHistory] = useState<SearchHistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.SEARCH_HISTORY);
      return saved ? JSON.parse(saved) : [
        { id: 'sh-1', texto_pesquisa: 'iPhone 15 Pro Max', created_at: new Date().toISOString() },
        { id: 'sh-2', texto_pesquisa: 'Painel Solar 550W', created_at: new Date().toISOString() },
        { id: 'sh-3', texto_pesquisa: 'Gerador Inverter', created_at: new Date().toISOString() }
      ];
    } catch (e) {
      return [];
    }
  });

  // 3. Search Trends State
  const [searchTrends, setSearchTrends] = useState<SearchTrend[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.SEARCH_TRENDS);
      return saved ? JSON.parse(saved) : INITIAL_SEARCH_TRENDS;
    } catch (e) {
      return INITIAL_SEARCH_TRENDS;
    }
  });

  // 4. Category Visits (Analytics)
  const [categoryVisits, setCategoryVisits] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.CATEGORY_VISITS);
      return saved ? JSON.parse(saved) : {
        'cat-1': 1420,
        'cat-2': 980,
        'cat-3': 750,
        'cat-[#FF6B00]': 610
      };
    } catch (e) {
      return {};
    }
  });

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.SEARCH_HISTORY, JSON.stringify(searchHistory));
  }, [searchHistory]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.SEARCH_TRENDS, JSON.stringify(searchTrends));
  }, [searchTrends]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.CATEGORY_VISITS, JSON.stringify(categoryVisits));
  }, [categoryVisits]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.STORES, JSON.stringify(stores));
  }, [stores]);

  const updateStoreProfile = (storeId: string, updates: Partial<Store>) => {
    setStores(prev => prev.map(st => st.id === storeId ? { ...st, ...updates } : st));
  };

  const toggleStoreFeaturedProduct = (storeId: string, productId: string) => {
    setStores(prev => prev.map(st => {
      if (st.id !== storeId) return st;
      const current = st.featured_product_ids || [];
      const updated = current.includes(productId)
        ? current.filter(id => id !== productId)
        : [...current, productId];
      return { ...st, featured_product_ids: updated };
    }));
  };

  const getStoreProducts = (storeId: string) => {
    return products.filter(p => p.store_id === storeId || p.store_name === storeId);
  };

  // Category Admin Handlers
  const addCategory = (newCat: Omit<Category, 'id'>) => {
    const id = `cat-${Date.now()}`;
    const categoryToAdd: Category = {
      ...newCat,
      id,
      subcategories: newCat.subcategories || []
    };

    if (newCat.parent_id) {
      // Add as subcategory to parent
      setCategories(prev => prev.map(c => {
        if (c.id === newCat.parent_id) {
          const subs = c.subcategories || [];
          return {
            ...c,
            subcategories: [...subs, categoryToAdd]
          };
        }
        return c;
      }));
    } else {
      setCategories(prev => [...prev, categoryToAdd]);
    }
  };

  const updateCategory = (id: string, updates: Partial<Category>) => {
    setCategories(prev => {
      const updateRecursive = (cats: Category[]): Category[] => {
        return cats.map(c => {
          if (c.id === id) {
            return { ...c, ...updates };
          }
          if (c.subcategories && c.subcategories.length > 0) {
            return { ...c, subcategories: updateRecursive(c.subcategories) };
          }
          return c;
        });
      };
      return updateRecursive(prev);
    });
  };

  const deleteCategory = (id: string) => {
    setCategories(prev => {
      const deleteRecursive = (cats: Category[]): Category[] => {
        return cats
          .filter(c => c.id !== id)
          .map(c => ({
            ...c,
            subcategories: c.subcategories ? deleteRecursive(c.subcategories) : []
          }));
      };
      return deleteRecursive(prev);
    });
  };

  const toggleCategoryStatus = (id: string) => {
    setCategories(prev => {
      const toggleRecursive = (cats: Category[]): Category[] => {
        return cats.map(c => {
          if (c.id === id) {
            return { ...c, activo: !c.activo };
          }
          if (c.subcategories && c.subcategories.length > 0) {
            return { ...c, subcategories: toggleRecursive(c.subcategories) };
          }
          return c;
        });
      };
      return toggleRecursive(prev);
    });
  };

  const reorderCategories = (orderedIds: string[]) => {
    setCategories(prev => {
      const map = new Map<string, Category>(prev.map(c => [c.id, c]));
      const newOrdered: Category[] = [];
      orderedIds.forEach((id, index) => {
        const catItem = map.get(id);
        if (catItem) {
          const updatedItem: Category = {
            id: catItem.id,
            nome: catItem.nome,
            slug: catItem.slug,
            descricao: catItem.descricao,
            icone: catItem.icone,
            imagem: catItem.imagem,
            parent_id: catItem.parent_id,
            activo: catItem.activo,
            ordem: index + 1,
            seo_title: catItem.seo_title,
            seo_description: catItem.seo_description,
            subcategories: catItem.subcategories
          };
          newOrdered.push(updatedItem);
        }
      });
      return newOrdered;
    });
  };

  // Search Recording
  const recordSearchQuery = (term: string, resultCount?: number) => {
    const trimmed = term.trim();
    if (!trimmed || trimmed.length < 2) return;

    // Add to user search history (top of list)
    setSearchHistory(prev => {
      const filtered = prev.filter(h => h.texto_pesquisa.toLowerCase() !== trimmed.toLowerCase());
      const newItem: SearchHistoryItem = {
        id: `sh-${Date.now()}`,
        texto_pesquisa: trimmed,
        created_at: new Date().toISOString()
      };
      return [newItem, ...filtered].slice(0, 10);
    });

    // Update search trend popularity
    setSearchTrends(prev => {
      const existing = prev.find(t => t.termo.toLowerCase() === trimmed.toLowerCase());
      if (existing) {
        return prev.map(t => 
          t.id === existing.id 
            ? { ...t, total_pesquisas: t.total_pesquisas + 1 }
            : t
        );
      } else {
        const newTrend: SearchTrend = {
          id: `st-${Date.now()}`,
          termo: trimmed,
          total_pesquisas: 1,
          tendencia: 'ALTA'
        };
        return [newTrend, ...prev];
      }
    });
  };

  const clearSearchHistory = () => setSearchHistory([]);

  const removeSearchHistoryItem = (id: string) => {
    setSearchHistory(prev => prev.filter(h => h.id !== id));
  };

  const recordCategoryVisit = (categoryId: string) => {
    setCategoryVisits(prev => ({
      ...prev,
      [categoryId]: (prev[categoryId] || 0) + 1
    }));
  };

  // Advanced Multi-Criteria Filter Method
  const getFilteredProducts = (filters: SearchFilterState) => {
    let result = [...products];

    // 1. Text Query Filter (Name, Description, Brand, Store)
    if (filters.query && filters.query.trim()) {
      const q = filters.query.toLowerCase().trim();
      result = result.filter(p => 
        p.nome.toLowerCase().includes(q) ||
        p.descricao.toLowerCase().includes(q) ||
        p.marca.toLowerCase().includes(q) ||
        p.store_name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
      );
    }

    // 2. Category / Subcategory Filter
    if (filters.categoryId && filters.categoryId !== 'todas') {
      result = result.filter(p => 
        p.category_slug === filters.categoryId || 
        p.category_id === filters.categoryId
      );
    }

    if (filters.subcategoryId && filters.subcategoryId !== 'todas') {
      result = result.filter(p => p.subcategory_id === filters.subcategoryId);
    }

    // 3. Store Filter
    if (filters.storeId && filters.storeId !== 'todas') {
      result = result.filter(p => p.store_id === filters.storeId);
    }

    // 4. Brand Filter
    if (filters.marca && filters.marca !== 'todas') {
      result = result.filter(p => p.marca.toLowerCase() === filters.marca.toLowerCase());
    }

    // 5. Price Min / Max Filter
    if (filters.minPrice !== null && filters.minPrice !== undefined) {
      result = result.filter(p => (p.preco_promocional || p.preco) >= (filters.minPrice as number));
    }

    if (filters.maxPrice !== null && filters.maxPrice !== undefined) {
      result = result.filter(p => (p.preco_promocional || p.preco) <= (filters.maxPrice as number));
    }

    // 6. Item Condition Filter (NOVO, SEMI_NOVO, USADO)
    if (filters.estadoItem && filters.estadoItem !== 'TODOS') {
      result = result.filter(p => p.estado_item === filters.estadoItem);
    }

    // 7. Promotions Only Filter
    if (filters.apenasPromocao) {
      result = result.filter(p => Boolean(p.preco_promocional && p.preco_promocional < p.preco));
    }

    // 8. Stock Availability
    if (filters.emEstoque) {
      result = result.filter(p => p.estoque > 0);
    }

    // 9. Rating Filter
    if (filters.minRating && filters.minRating > 0) {
      result = result.filter(p => p.avaliacao_media >= filters.minRating);
    }

    // 10. Province Filter
    if (filters.provincia && filters.provincia !== 'todas') {
      result = result.filter(p => p.provincia.toLowerCase() === filters.provincia.toLowerCase());
    }

    // 11. Sorting
    switch (filters.sortBy) {
      case 'recentes':
        result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        break;
      case 'mais_vendidos':
        result.sort((a, b) => b.vendas_count - a.vendas_count);
        break;
      case 'menor_preco':
        result.sort((a, b) => (a.preco_promocional || a.preco) - (b.preco_promocional || b.preco));
        break;
      case 'maior_preco':
        result.sort((a, b) => (b.preco_promocional || b.preco) - (a.preco_promocional || a.preco));
        break;
      case 'maior_avaliacao':
        result.sort((a, b) => b.avaliacao_media - a.avaliacao_media);
        break;
      case 'maior_desconto':
        result.sort((a, b) => {
          const descA = a.preco_promocional ? ((a.preco - a.preco_promocional) / a.preco) : 0;
          const descB = b.preco_promocional ? ((b.preco - b.preco_promocional) / b.preco) : 0;
          return descB - descA;
        });
        break;
      case 'relevancia':
      default:
        // Sponsored products first, then highest rating
        result.sort((a, b) => {
          if (a.patrocinado && !b.patrocinado) return -1;
          if (!a.patrocinado && b.patrocinado) return 1;
          return b.avaliacao_media - a.avaliacao_media;
        });
        break;
    }

    return { products: result, totalCount: result.length };
  };

  const getCategoryBySlug = (slug: string) => {
    for (const cat of categories) {
      if (cat.slug === slug) return cat;
      if (cat.subcategories) {
        const sub = cat.subcategories.find(s => s.slug === slug);
        if (sub) return sub;
      }
    }
    return undefined;
  };

  const getProductBySlug = (slug: string) => {
    return products.find(p => p.slug === slug || p.id === slug);
  };

  const getStoreBySlug = (slug: string) => {
    return stores.find(s => s.slug === slug || s.id === slug);
  };

  // Compute Analytics Stats for Admin
  const analytics: SearchAnalyticsStats = useMemo(() => {
    const sortedVisitedCats = Object.entries(categoryVisits)
      .map(([id, acessos]) => {
        const cat = categories.find(c => c.id === id);
        return {
          id,
          nome: cat ? cat.nome : id,
          acessos: Number(acessos) || 0
        };
      })
      .sort((a, b) => Number(b.acessos) - Number(a.acessos));

    const sortedTopProducts = products
      .map(p => ({
        id: p.id,
        nome: p.nome,
        buscas: p.visualizacoes + p.vendas_count * 2
      }))
      .sort((a, b) => b.buscas - a.buscas)
      .slice(0, 5);

    const terms = searchTrends.map(t => ({
      termo: t.termo,
      count: t.total_pesquisas
    }));

    return {
      termosMaisPesquisados: terms,
      categoriasMaisVisitadas: sortedVisitedCats,
      produtosMaisProcurados: sortedTopProducts,
      pesquisasSemResultado: [
        { termo: 'PlayStation 5 Slim', count: 18, data: 'Hoje' },
        { termo: 'Frigorífico Inverter Side by Side', count: 12, data: 'Ontem' },
        { termo: 'Bateria de Lítio 10kWh Solar', count: 9, data: 'Há 2 dias' }
      ],
      totalPesquisasHoje: 3840,
      taxaConversaoPesquisa: 14.8
    };
  }, [categories, products, searchTrends, categoryVisits]);

  return (
    <CatalogContext.Provider value={{
      categories,
      stores,
      products,
      searchHistory,
      searchTrends,
      analytics,
      addCategory,
      updateCategory,
      deleteCategory,
      toggleCategoryStatus,
      reorderCategories,
      recordSearchQuery,
      clearSearchHistory,
      removeSearchHistoryItem,
      recordCategoryVisit,
      updateStoreProfile,
      toggleStoreFeaturedProduct,
      getStoreProducts,
      getFilteredProducts,
      getCategoryBySlug,
      getProductBySlug,
      getStoreBySlug
    }}>
      {children}
    </CatalogContext.Provider>
  );
};

export const useCatalog = () => {
  const context = useContext(CatalogContext);
  if (!context) {
    throw new Error('useCatalog must be used within a CatalogProvider');
  }
  return context;
};
