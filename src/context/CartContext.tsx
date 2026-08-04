import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { Product } from '../types/catalog';
import { useAuth } from './AuthContext';
import { addToast } from '../components/common/Toast';

export interface CartItem {
  id: string;
  product: Product;
  quantity: number;
  selected: boolean;
  price_at_addition: number;
  created_at: string;
}

export interface SavedItem {
  id: string;
  product: Product;
  saved_at: string;
}

export interface AppliedCoupon {
  code: string;
  discountType: 'PERCENTAGE' | 'FIXED' | 'FREE_SHIPPING' | 'CATEGORY' | 'STORE';
  value: number; // e.g. 10 (%) or 5000 (Kz)
  minOrderValue?: number;
  targetCategoryId?: string;
  targetStoreId?: string;
  description: string;
}

export interface ShippingLocation {
  province: string;
  municipality: string;
  neighborhood: string;
  estimatedCost: number;
  estimatedDays: string;
}

export interface StoreCartGroup {
  storeId: string;
  storeName: string;
  province: string;
  cidade: string;
  items: CartItem[];
  subtotal: number;
  allSelected: boolean;
}

interface CartContextType {
  cartItems: CartItem[];
  savedForLater: SavedItem[];
  favorites: string[]; // Product IDs
  appliedCoupon: AppliedCoupon | null;
  shipping: ShippingLocation;
  isMiniCartOpen: boolean;
  
  // Drawer controls
  openMiniCart: () => void;
  closeMiniCart: () => void;
  toggleMiniCart: () => void;

  // Cart operations
  addToCart: (product: Product, quantity?: number) => { success: boolean; message: string };
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, newQuantity: number) => { success: boolean; message: string };
  toggleSelectItem: (itemId: string) => void;
  toggleSelectAllStore: (storeId: string) => void;
  toggleSelectAll: () => void;
  clearCart: () => void;

  // Save for later
  saveForLater: (itemId: string) => void;
  moveToCartFromSaved: (savedId: string) => void;
  removeSavedForLater: (savedId: string) => void;

  // Favorites
  moveToFavorites: (itemId: string) => void;
  toggleFavoriteProduct: (productId: string) => void;
  isProductFavorite: (productId: string) => boolean;

  // Coupons
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;

  // Shipping simulation
  updateShippingLocation: (province: string, municipality?: string, neighborhood?: string) => void;

  // Computed properties
  totalItemsCount: number;
  selectedItemsCount: number;
  groupedByStore: StoreCartGroup[];
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  grandTotal: number;
  allSelected: boolean;
}

const LOCAL_STORAGE_KEYS = {
  CART: 'zunga_shopping_cart_v2',
  SAVED_LATER: 'zunga_saved_later_v2',
  FAVORITES: 'zunga_favorites_v2',
  COUPON: 'zunga_applied_coupon_v2',
  SHIPPING: 'zunga_shipping_sim_v2',
  METADATA: 'zunga_cart_metadata_v2'
};

// Available coupons for demonstration
export const AVAILABLE_COUPONS: AppliedCoupon[] = [
  {
    code: 'ZUNGA10',
    discountType: 'PERCENTAGE',
    value: 10,
    minOrderValue: 10000,
    description: '10% de desconto em compras acima de 10.000 Kz'
  },
  {
    code: 'FRETEGRATIS',
    discountType: 'FREE_SHIPPING',
    value: 0,
    description: 'Entrega Grátis para qualquer província de Angola'
  },
  {
    code: 'PRIMEIRACOMPRA',
    discountType: 'FIXED',
    value: 5000,
    minOrderValue: 20000,
    description: 'Desconto de 5.000 Kz na primeira compra (acima de 20.000 Kz)'
  },
  {
    code: 'TECH20',
    discountType: 'CATEGORY',
    value: 15,
    targetCategoryId: 'cat-1', // Electrónica
    description: '15% de desconto especial na categoria de Electrónica & Tecnologia'
  }
];

// Delivery fee matrix by province (Angola)
export const PROVINCE_DELIVERY_RATES: Record<string, { cost: number; days: string }> = {
  'Luanda': { cost: 1500, days: '1 a 2 dias úteis' },
  'Benguela': { cost: 3500, days: '2 a 4 dias úteis' },
  'Huambo': { cost: 4000, days: '3 a 5 dias úteis' },
  'Huíla': { cost: 4500, days: '3 a 5 dias úteis' },
  'Cabinda': { cost: 5000, days: '3 a 6 dias úteis' },
  'Cuanza Sul': { cost: 3000, days: '2 a 4 dias úteis' },
  'Cuanza Norte': { cost: 3000, days: '2 a 4 dias úteis' },
  'UÍge': { cost: 4000, days: '3 a 5 dias úteis' },
  'Malanje': { cost: 3800, days: '3 a 5 dias úteis' },
  'Zaire': { cost: 4200, days: '3 a 5 dias úteis' },
  'Namibe': { cost: 4800, days: '4 a 6 dias úteis' },
  'Lunda Norte': { cost: 6000, days: '4 a 7 dias úteis' },
  'Lunda Sul': { cost: 6000, days: '4 a 7 dias úteis' },
  'Moxico': { cost: 6500, days: '5 a 8 dias úteis' },
  'Bié': { cost: 4500, days: '3 a 5 dias úteis' },
  'Quando Cubango': { cost: 7000, days: '5 a 9 dias úteis' },
  'Cunene': { cost: 5500, days: '4 a 7 dias úteis' },
  'Bengo': { cost: 2000, days: '1 a 3 dias úteis' }
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [isMiniCartOpen, setIsMiniCartOpen] = useState(false);

  // 1. Initial Cart Items State
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.CART);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // 2. Saved for Later State
  const [savedForLater, setSavedForLater] = useState<SavedItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.SAVED_LATER);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // 3. Favorites State
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.FAVORITES);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // 4. Applied Coupon State
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.COUPON);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // 5. Shipping Simulation State
  const [shipping, setShipping] = useState<ShippingLocation>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.SHIPPING);
      return saved ? JSON.parse(saved) : {
        province: 'Luanda',
        municipality: 'Luanda',
        neighborhood: 'Maianga',
        estimatedCost: 1500,
        estimatedDays: '1 a 2 dias úteis'
      };
    } catch {
      return {
        province: 'Luanda',
        municipality: 'Luanda',
        neighborhood: 'Maianga',
        estimatedCost: 1500,
        estimatedDays: '1 a 2 dias úteis'
      };
    }
  });

  // Sync to LocalStorage & update abandoned cart metadata
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.CART, JSON.stringify(cartItems));
    
    // Save metadata for abandoned cart recovery simulation
    const metadata = {
      cartId: `cart-${user?.id || 'guest'}`,
      userId: user?.id || null,
      itemsCount: cartItems.reduce((acc, i) => acc + i.quantity, 0),
      totalValue: cartItems.reduce((acc, i) => acc + ((i.product.preco_promocional || i.product.preco) * i.quantity), 0),
      lastActivityAt: new Date().toISOString()
    };
    localStorage.setItem(LOCAL_STORAGE_KEYS.METADATA, JSON.stringify(metadata));
  }, [cartItems, user]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.SAVED_LATER, JSON.stringify(savedForLater));
  }, [savedForLater]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    if (appliedCoupon) {
      localStorage.setItem(LOCAL_STORAGE_KEYS.COUPON, JSON.stringify(appliedCoupon));
    } else {
      localStorage.removeItem(LOCAL_STORAGE_KEYS.COUPON);
    }
  }, [appliedCoupon]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.SHIPPING, JSON.stringify(shipping));
  }, [shipping]);

  // Drawer Controls
  const openMiniCart = () => setIsMiniCartOpen(true);
  const closeMiniCart = () => setIsMiniCartOpen(false);
  const toggleMiniCart = () => setIsMiniCartOpen(prev => !prev);

  // Cart Operations
  const addToCart = (product: Product, quantityRequested: number = 1) => {
    // 1. Validation checks
    if (product.status === 'INACTIVO' || product.status === 'REJEITADO') {
      const msg = 'Este produto está temporariamente indisponível.';
      addToast('error', 'Produto Indisponível', msg);
      return { success: false, message: msg };
    }

    const availableStock = product.estoque !== undefined ? product.estoque : product.stock;
    if (availableStock <= 0) {
      const msg = 'Infelizmente este artigo está esgotado no momento.';
      addToast('error', 'Sem Stock', msg);
      return { success: false, message: msg };
    }

    const existingIndex = cartItems.findIndex(item => item.product.id === product.id);
    const price = product.preco_promocional || product.preco;

    if (existingIndex > -1) {
      const currentQty = cartItems[existingIndex].quantity;
      const targetQty = currentQty + quantityRequested;

      if (targetQty > availableStock) {
        // Cap to max stock
        const adjustedQty = availableStock;
        setCartItems(prev => prev.map((item, idx) => 
          idx === existingIndex ? { ...item, quantity: adjustedQty } : item
        ));

        const msg = `Quantidade ajustada para ${availableStock} unidades (stock máximo disponível).`;
        addToast('warning', 'Stock Limitado', msg);
        openMiniCart();
        return { success: true, message: msg };
      } else {
        setCartItems(prev => prev.map((item, idx) => 
          idx === existingIndex ? { ...item, quantity: targetQty } : item
        ));

        const msg = `${quantityRequested}x ${product.nome} adicionado ao carrinho!`;
        addToast('success', 'Adicionado ao Carrinho', msg);
        openMiniCart();
        return { success: true, message: msg };
      }
    } else {
      const finalQty = Math.min(quantityRequested, availableStock);
      const newItem: CartItem = {
        id: `ci-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        product,
        quantity: finalQty,
        selected: true,
        price_at_addition: price,
        created_at: new Date().toISOString()
      };

      setCartItems(prev => [newItem, ...prev]);

      if (finalQty < quantityRequested) {
        const msg = `Adicionado ${finalQty} unidade(s) de acordo com o stock disponível.`;
        addToast('warning', 'Stock Parcial', msg);
      } else {
        const msg = `${product.nome} adicionado ao carrinho!`;
        addToast('success', 'Adicionado ao Carrinho', msg);
      }

      openMiniCart();
      return { success: true, message: `${product.nome} adicionado ao carrinho!` };
    }
  };

  const removeFromCart = (itemId: string) => {
    const item = cartItems.find(i => i.id === itemId);
    setCartItems(prev => prev.filter(i => i.id !== itemId));
    if (item) {
      addToast('info', 'Item Removido', `${item.product.nome} foi removido do carrinho.`);
    }
  };

  const updateQuantity = (itemId: string, newQuantity: number) => {
    const item = cartItems.find(i => i.id === itemId);
    if (!item) return { success: false, message: 'Item não encontrado.' };

    if (newQuantity < 1) {
      removeFromCart(itemId);
      return { success: true, message: 'Item removido.' };
    }

    const availableStock = item.product.estoque !== undefined ? item.product.estoque : item.product.stock;

    if (newQuantity > availableStock) {
      setCartItems(prev => prev.map(i => i.id === itemId ? { ...i, quantity: availableStock } : i));
      const msg = `Quantidade superior ao stock disponível (${availableStock} unidades).`;
      addToast('warning', 'Aviso de Stock', msg);
      return { success: false, message: msg };
    }

    setCartItems(prev => prev.map(i => i.id === itemId ? { ...i, quantity: newQuantity } : i));
    return { success: true, message: 'Quantidade actualizada.' };
  };

  const toggleSelectItem = (itemId: string) => {
    setCartItems(prev => prev.map(i => i.id === itemId ? { ...i, selected: !i.selected } : i));
  };

  const toggleSelectAllStore = (storeId: string) => {
    const storeItems = cartItems.filter(i => i.product.store_id === storeId);
    const areAllSelected = storeItems.every(i => i.selected);

    setCartItems(prev => prev.map(i => {
      if (i.product.store_id === storeId) {
        return { ...i, selected: !areAllSelected };
      }
      return i;
    }));
  };

  const toggleSelectAll = () => {
    const areAllSelected = cartItems.length > 0 && cartItems.every(i => i.selected);
    setCartItems(prev => prev.map(i => ({ ...i, selected: !areAllSelected })));
  };

  const clearCart = () => {
    setCartItems([]);
    setAppliedCoupon(null);
  };

  // Save for later
  const saveForLater = (itemId: string) => {
    const item = cartItems.find(i => i.id === itemId);
    if (!item) return;

    // Check if already in saved list
    const alreadySaved = savedForLater.some(s => s.product.id === item.product.id);
    if (!alreadySaved) {
      const savedItem: SavedItem = {
        id: `sl-${Date.now()}`,
        product: item.product,
        saved_at: new Date().toISOString()
      };
      setSavedForLater(prev => [savedItem, ...prev]);
    }

    // Remove from active cart
    setCartItems(prev => prev.filter(i => i.id !== itemId));
    addToast('success', 'Guardado para Mais Tarde', `${item.product.nome} movido para a sua lista reservada.`);
  };

  const moveToCartFromSaved = (savedId: string) => {
    const saved = savedForLater.find(s => s.id === savedId);
    if (!saved) return;

    // Add back to cart
    addToCart(saved.product, 1);
    // Remove from saved
    setSavedForLater(prev => prev.filter(s => s.id !== savedId));
  };

  const removeSavedForLater = (savedId: string) => {
    setSavedForLater(prev => prev.filter(s => s.id !== savedId));
    addToast('info', 'Removido', 'Item removido dos guardados.');
  };

  // Favorites
  const moveToFavorites = (itemId: string) => {
    const item = cartItems.find(i => i.id === itemId);
    if (!item) return;

    if (!favorites.includes(item.product.id)) {
      setFavorites(prev => [...prev, item.product.id]);
    }

    setCartItems(prev => prev.filter(i => i.id !== itemId));
    addToast('success', 'Guardado nos Favoritos', `${item.product.nome} adicionado à sua lista de favoritos.`);
  };

  const toggleFavoriteProduct = (productId: string) => {
    if (favorites.includes(productId)) {
      setFavorites(prev => prev.filter(id => id !== productId));
      addToast('info', 'Favoritos', 'Produto removido dos favoritos.');
    } else {
      setFavorites(prev => [...prev, productId]);
      addToast('success', 'Favoritos', 'Produto adicionado aos favoritos!');
    }
  };

  const isProductFavorite = (productId: string) => favorites.includes(productId);

  // Apply Promo Coupon
  const applyCoupon = (code: string) => {
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) return { success: false, message: 'Insira um código promocional válido.' };

    const found = AVAILABLE_COUPONS.find(c => c.code === cleanCode);
    if (!found) {
      const msg = 'Cupão inválido ou expirado.';
      addToast('error', 'Cupão Inválido', msg);
      return { success: false, message: msg };
    }

    // Calculate subtotal to check minOrderValue
    const selectedItems = cartItems.filter(i => i.selected);
    const currentSubtotal = selectedItems.reduce((acc, i) => acc + ((i.product.preco_promocional || i.product.preco) * i.quantity), 0);

    if (found.minOrderValue && currentSubtotal < found.minOrderValue) {
      const msg = `Este cupão exige um valor mínimo de compra de ${found.minOrderValue.toLocaleString('pt-AO')} Kz.`;
      addToast('warning', 'Valor Mínimo Não Atingido', msg);
      return { success: false, message: msg };
    }

    setAppliedCoupon(found);
    addToast('success', 'Cupão Aplicado!', `Cupão ${found.code} ativado com sucesso: ${found.description}`);
    return { success: true, message: 'Cupão aplicado com sucesso!' };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    addToast('info', 'Cupão Removido', 'Código promocional removido do carrinho.');
  };

  // Shipping simulation
  const updateShippingLocation = (prov: string, muni?: string, neigh?: string) => {
    const rateInfo = PROVINCE_DELIVERY_RATES[prov] || { cost: 3500, days: '2 a 5 dias úteis' };
    setShipping({
      province: prov,
      municipality: muni || prov,
      neighborhood: neigh || 'Centro',
      estimatedCost: rateInfo.cost,
      estimatedDays: rateInfo.days
    });
    addToast('info', 'Frete Actualizado', `Simulação para ${prov} (${rateInfo.days}): ${rateInfo.cost.toLocaleString('pt-AO')} Kz`);
  };

  // Computed Values
  const totalItemsCount = useMemo(() => {
    return cartItems.reduce((acc, item) => acc + item.quantity, 0);
  }, [cartItems]);

  const selectedItemsCount = useMemo(() => {
    return cartItems.filter(i => i.selected).reduce((acc, item) => acc + item.quantity, 0);
  }, [cartItems]);

  const allSelected = useMemo(() => {
    return cartItems.length > 0 && cartItems.every(i => i.selected);
  }, [cartItems]);

  // Group items by store
  const groupedByStore: StoreCartGroup[] = useMemo(() => {
    const map = new Map<string, CartItem[]>();

    cartItems.forEach(item => {
      const storeId = item.product.store_id || 'loja-zunga';
      if (!map.has(storeId)) {
        map.set(storeId, []);
      }
      map.get(storeId)!.push(item);
    });

    const groups: StoreCartGroup[] = [];
    map.forEach((items, storeId) => {
      const sampleProduct = items[0].product;
      const storeSubtotal = items
        .filter(i => i.selected)
        .reduce((acc, i) => acc + ((i.product.preco_promocional || i.product.preco) * i.quantity), 0);
      const storeAllSelected = items.every(i => i.selected);

      groups.push({
        storeId,
        storeName: sampleProduct.store_name || 'Loja Parceira ZUNGA',
        province: sampleProduct.provincia || 'Luanda',
        cidade: sampleProduct.cidade || 'Luanda',
        items,
        subtotal: storeSubtotal,
        allSelected: storeAllSelected
      });
    });

    return groups;
  }, [cartItems]);

  // Subtotal of selected items
  const subtotal = useMemo(() => {
    return cartItems
      .filter(i => i.selected)
      .reduce((acc, i) => acc + ((i.product.preco_promocional || i.product.preco) * i.quantity), 0);
  }, [cartItems]);

  // Discount Amount
  const discountAmount = useMemo(() => {
    if (!appliedCoupon || subtotal === 0) return 0;

    switch (appliedCoupon.discountType) {
      case 'PERCENTAGE':
        return Math.round((subtotal * appliedCoupon.value) / 100);
      case 'FIXED':
        return Math.min(appliedCoupon.value, subtotal);
      case 'CATEGORY':
        // Sum subtotal of items in target category
        const catSubtotal = cartItems
          .filter(i => i.selected && (i.product.category_id === appliedCoupon.targetCategoryId || i.product.category_slug === appliedCoupon.targetCategoryId))
          .reduce((acc, i) => acc + ((i.product.preco_promocional || i.product.preco) * i.quantity), 0);
        return Math.round((catSubtotal * appliedCoupon.value) / 100);
      case 'FREE_SHIPPING':
        return 0; // Handled in shipping cost
      default:
        return 0;
    }
  }, [appliedCoupon, subtotal, cartItems]);

  // Effective Shipping Cost
  const shippingCost = useMemo(() => {
    if (subtotal === 0) return 0;
    if (appliedCoupon?.discountType === 'FREE_SHIPPING') return 0;
    // Free shipping threshold for orders > 100.000 Kz
    if (subtotal >= 100000) return 0;
    return shipping.estimatedCost;
  }, [subtotal, appliedCoupon, shipping]);

  // Grand Total
  const grandTotal = useMemo(() => {
    const total = subtotal - discountAmount + shippingCost;
    return Math.max(0, total);
  }, [subtotal, discountAmount, shippingCost]);

  return (
    <CartContext.Provider value={{
      cartItems,
      savedForLater,
      favorites,
      appliedCoupon,
      shipping,
      isMiniCartOpen,
      openMiniCart,
      closeMiniCart,
      toggleMiniCart,
      addToCart,
      removeFromCart,
      updateQuantity,
      toggleSelectItem,
      toggleSelectAllStore,
      toggleSelectAll,
      clearCart,
      saveForLater,
      moveToCartFromSaved,
      removeSavedForLater,
      moveToFavorites,
      toggleFavoriteProduct,
      isProductFavorite,
      applyCoupon,
      removeCoupon,
      updateShippingLocation,
      totalItemsCount,
      selectedItemsCount,
      groupedByStore,
      subtotal,
      discountAmount,
      shippingCost,
      grandTotal,
      allSelected
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
