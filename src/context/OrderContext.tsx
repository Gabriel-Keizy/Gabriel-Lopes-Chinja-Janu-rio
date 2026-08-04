import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  Order, 
  OrderStatus, 
  OrderFilterOptions, 
  VendorOrderStats, 
  AdminOrderStats, 
  OrderHistoryLog, 
  OrderNotification,
  RefundType,
  SubOrder,
  OrderItem 
} from '../types/order';
import { INITIAL_MOCK_ORDERS } from '../data/mockOrders';
import { useAuth } from './AuthContext';

interface OrderContextType {
  orders: Order[];
  notifications: OrderNotification[];
  unreadNotificationCount: number;
  markNotificationAsRead: (notificationId: string) => void;
  markAllNotificationsAsRead: () => void;
  createOrderFromCheckout: (checkoutData: any) => Promise<Order>;
  updateOrderStatus: (
    orderId: string, 
    newStatus: OrderStatus, 
    userRole: 'CLIENTE' | 'VENDEDOR' | 'ADMIN', 
    observation?: string,
    subOrderId?: string
  ) => Promise<boolean>;
  cancelOrder: (
    orderId: string, 
    userRole: 'CLIENTE' | 'VENDEDOR' | 'ADMIN', 
    reason: string
  ) => Promise<boolean>;
  processRefund: (
    orderId: string, 
    refundType: RefundType, 
    amount: number, 
    reason: string
  ) => Promise<boolean>;
  getOrderByIdOrNumber: (identifier: string) => Order | undefined;
  getFilteredOrders: (options: OrderFilterOptions) => Order[];
  getVendorStats: (storeId?: string) => VendorOrderStats;
  getAdminStats: () => AdminOrderStats;
  exportOrdersToCSV: (filteredOrders: Order[]) => void;
  generateInvoicePDF: (order: Order) => void;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'zunga_orders_v1';
const LOCAL_STORAGE_NOTIFS_KEY = 'zunga_order_notifs_v1';

export const OrderProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, addToast } = useAuth();
  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_MOCK_ORDERS;
    } catch (e) {
      return INITIAL_MOCK_ORDERS;
    }
  });

  const [notifications, setNotifications] = useState<OrderNotification[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_NOTIFS_KEY);
      if (saved) return JSON.parse(saved);
      // Extract from initial mock orders
      return INITIAL_MOCK_ORDERS.flatMap(o => o.notificacoes || []);
    } catch (e) {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(orders));
    } catch (e) {
      console.error('Failed to save orders to localStorage', e);
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_NOTIFS_KEY, JSON.stringify(notifications));
    } catch (e) {
      console.error('Failed to save notifications to localStorage', e);
    }
  }, [notifications]);

  const unreadNotificationCount = notifications.filter(
    n => !n.lida && (user?.id ? n.user_id === user.id || n.user_type === user.tipo_utilizador : true)
  ).length;

  const markNotificationAsRead = (notificationId: string) => {
    setNotifications(prev => prev.map(n => n.id === notificationId ? { ...n, lida: true } : n));
  };

  const markAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, lida: true })));
  };

  // Helper to push new notification
  const notifyUsers = (orderId: string, orderNumber: string, status: OrderStatus, customMessage?: string) => {
    const now = new Date().toISOString();
    const newNotifs: OrderNotification[] = [
      {
        id: `notif-${Date.now()}-cli`,
        order_id: orderId,
        user_id: user?.id || 'client-id',
        user_type: 'CLIENTE',
        titulo: `Atualização do Pedido ${orderNumber}`,
        mensagem: customMessage || `O estado da sua encomenda foi alterado para "${status.replace(/_/g, ' ')}".`,
        lida: false,
        created_at: now,
      },
      {
        id: `notif-${Date.now()}-vend`,
        order_id: orderId,
        user_id: 'vend-id',
        user_type: 'VENDEDOR',
        titulo: `Estado da Encomenda ${orderNumber}`,
        mensagem: `A encomenda ${orderNumber} passou para o estado: ${status.replace(/_/g, ' ')}.`,
        lida: false,
        created_at: now,
      },
      {
        id: `notif-${Date.now()}-admin`,
        order_id: orderId,
        user_id: 'admin-id',
        user_type: 'ADMIN',
        titulo: `Log de Auditoria: Encomenda ${orderNumber}`,
        mensagem: `Transição de estado registada no sistema para ${status}.`,
        lida: false,
        created_at: now,
      }
    ];

    setNotifications(prev => [...newNotifs, ...prev]);
  };

  // Auto-generate order number in format ZNG-2026-XXXXXX
  const generateOrderNumber = (): string => {
    const count = orders.length + 1;
    const formattedNum = String(count).padStart(6, '0');
    return `ZNG-2026-${formattedNum}`;
  };

  // Create order from Checkout
  const createOrderFromCheckout = async (checkoutData: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    address: any;
    paymentMethod: any;
    deliveryMethod: any;
    subtotal: number;
    discount: number;
    shippingFee: number;
    grandTotal: number;
    groupedByStore: any[];
  }): Promise<Order> => {
    const now = new Date().toISOString();
    const mainOrderNumber = generateOrderNumber();
    const orderId = `ord-${Date.now()}`;

    // Generate multi-vendor sub-orders if multiple stores
    const hasMultipleStores = checkoutData.groupedByStore.length > 1;
    const subOrders: SubOrder[] = checkoutData.groupedByStore.map((storeGroup, idx) => {
      const suffix = String.fromCharCode(65 + idx); // 'A', 'B', 'C'
      const subNumber = hasMultipleStores ? `${mainOrderNumber}-${suffix}` : mainOrderNumber;
      
      const items: OrderItem[] = storeGroup.items
        .filter((i: any) => i.selected !== false)
        .map((i: any, itemIdx: number) => {
          const unitPrice = i.product.preco_promocional || i.product.preco;
          return {
            id: `item-${Date.now()}-${itemIdx}`,
            order_id: orderId,
            product_id: i.product.id,
            product_name: i.product.nome,
            product_sku: i.product.sku || `SKU-${i.product.id.slice(0, 6)}`,
            product_image: i.product.imagem_principal || i.product.foto_url || i.product.imagem_url,
            store_id: storeGroup.storeId,
            store_name: storeGroup.storeName,
            quantidade: i.quantity,
            preco: unitPrice,
            subtotal: unitPrice * i.quantity,
          };
        });

      return {
        id: `sub-${Date.now()}-${idx}`,
        numero_sub_pedido: subNumber,
        store_id: storeGroup.storeId,
        store_name: storeGroup.storeName,
        store_phone: '923 000 000',
        store_province: storeGroup.province || 'Luanda',
        estado: 'AGUARDANDO_CONFIRMACAO',
        items,
        subtotal: storeGroup.subtotal,
        valor_entrega: checkoutData.shippingFee / checkoutData.groupedByStore.length,
        total: storeGroup.subtotal + (checkoutData.shippingFee / checkoutData.groupedByStore.length),
        updated_at: now,
      };
    });

    const initialHistory: OrderHistoryLog = {
      id: `hist-${Date.now()}-1`,
      order_id: orderId,
      estado_anterior: undefined,
      novo_estado: 'AGUARDANDO_CONFIRMACAO',
      utilizador_id: user?.id || 'guest-user',
      utilizador_nome: checkoutData.customerName,
      utilizador_tipo: 'CLIENTE',
      observacao: `Encomenda criada no checkout. ${hasMultipleStores ? `Dividida em ${subOrders.length} sub-encomendas por loja.` : ''}`,
      created_at: now,
    };

    const newOrder: Order = {
      id: orderId,
      numero: mainOrderNumber,
      cliente_id: user?.id || 'guest-id',
      cliente_nome: checkoutData.customerName,
      cliente_email: checkoutData.customerEmail,
      cliente_telefone: checkoutData.customerPhone,
      morada: checkoutData.address,
      subtotal: checkoutData.subtotal,
      desconto: checkoutData.discount,
      valor_entrega: checkoutData.shippingFee,
      total: checkoutData.grandTotal,
      estado: 'AGUARDANDO_CONFIRMACAO',
      metodo_pagamento: checkoutData.paymentMethod,
      metodo_entrega: checkoutData.deliveryMethod,
      sub_encomendas: subOrders,
      historico: [initialHistory],
      notificacoes: [],
      created_at: now,
      updated_at: now,
    };

    setOrders(prev => [newOrder, ...prev]);

    // Send notifications
    notifyUsers(
      orderId, 
      mainOrderNumber, 
      'AGUARDANDO_CONFIRMACAO', 
      `A sua encomenda ${mainOrderNumber} de ${checkoutData.grandTotal.toLocaleString('pt-AO')} Kz foi submetida com sucesso!`
    );

    addToast('success', 'Encomenda Gerada', `Encomenda ${mainOrderNumber} registada na plataforma ZUNGA.`);
    return newOrder;
  };

  // Update order status with full audit log & notification
  const updateOrderStatus = async (
    orderId: string, 
    newStatus: OrderStatus, 
    userRole: 'CLIENTE' | 'VENDEDOR' | 'ADMIN', 
    observation?: string,
    subOrderId?: string
  ): Promise<boolean> => {
    const now = new Date().toISOString();
    let updatedOrderNumber = '';

    setOrders(prev => prev.map(order => {
      if (order.id !== orderId && order.numero !== orderId) return order;

      updatedOrderNumber = order.numero;
      const prevStatus = order.estado;

      // Update sub-orders if subOrderId is provided or update all suborders if main status changes
      const updatedSubOrders = order.sub_encomendas.map(sub => {
        if (!subOrderId || sub.id === subOrderId || sub.numero_sub_pedido === subOrderId) {
          return { ...sub, estado: newStatus, updated_at: now };
        }
        return sub;
      });

      // Calculate aggregated status for parent order if suborders differ
      const allSubStates = updatedSubOrders.map(s => s.estado);
      const isAllSame = allSubStates.every(s => s === allSubStates[0]);
      const parentNewStatus = isAllSame ? allSubStates[0] : newStatus;

      const newHistoryLog: OrderHistoryLog = {
        id: `hist-${Date.now()}`,
        order_id: order.id,
        estado_anterior: prevStatus,
        novo_estado: parentNewStatus,
        utilizador_id: user?.id || 'system',
        utilizador_nome: user?.nome || (userRole === 'ADMIN' ? 'Administrador ZUNGA' : userRole === 'VENDEDOR' ? 'Vendedor ZUNGA' : 'Cliente ZUNGA'),
        utilizador_tipo: userRole,
        observacao: observation || `Estado alterado para ${parentNewStatus.replace(/_/g, ' ')} por ${userRole.toLowerCase()}.`,
        created_at: now,
      };

      return {
        ...order,
        estado: parentNewStatus,
        sub_encomendas: updatedSubOrders,
        historico: [newHistoryLog, ...order.historico],
        updated_at: now,
      };
    }));

    if (updatedOrderNumber) {
      notifyUsers(orderId, updatedOrderNumber, newStatus, observation);
      addToast('info', 'Estado Atualizado', `Encomenda ${updatedOrderNumber} atualizada para ${newStatus.replace(/_/g, ' ')}.`);
      return true;
    }

    return false;
  };

  // Cancellation rules validation & execution
  const cancelOrder = async (
    orderId: string, 
    userRole: 'CLIENTE' | 'VENDEDOR' | 'ADMIN', 
    reason: string
  ): Promise<boolean> => {
    const targetOrder = getOrderByIdOrNumber(orderId);
    if (!targetOrder) {
      addToast('error', 'Erro', 'Encomenda não encontrada.');
      return false;
    }

    // Role-specific cancellation validation rules
    if (userRole === 'CLIENTE') {
      if (targetOrder.estado !== 'PENDENTE' && targetOrder.estado !== 'AGUARDANDO_CONFIRMACAO') {
        addToast(
          'error', 
          'Cancelamento Indisponível', 
          'Como o pedido já foi confirmado ou está em preparação, o cancelamento só pode ser solicitado ao vendedor ou suporte.'
        );
        return false;
      }
    }

    return await updateOrderStatus(
      orderId, 
      'CANCELADO', 
      userRole, 
      `Motivo do Cancelamento (${userRole}): ${reason}`
    );
  };

  // Refund processing for Admin or Vendor
  const processRefund = async (
    orderId: string, 
    refundType: RefundType, 
    amount: number, 
    reason: string
  ): Promise<boolean> => {
    const target = getOrderByIdOrNumber(orderId);
    if (!target) return false;

    const now = new Date().toISOString();

    setOrders(prev => prev.map(o => {
      if (o.id !== orderId && o.numero !== orderId) return o;

      const refundRecord = {
        id: `ref-${Date.now()}`,
        order_id: o.id,
        tipo: refundType,
        valor: amount,
        motivo: reason,
        processado_por: user?.nome || 'Administrador ZUNGA',
        created_at: now,
      };

      const historyLog: OrderHistoryLog = {
        id: `hist-${Date.now()}`,
        order_id: o.id,
        estado_anterior: o.estado,
        novo_estado: 'REEMBOLSADO',
        utilizador_id: user?.id || 'admin-id',
        utilizador_nome: user?.nome || 'Administrador Financeiro',
        utilizador_tipo: 'ADMIN',
        observacao: `Reembolso (${refundType.toUpperCase()}) no valor de ${amount.toLocaleString('pt-AO')} Kz processado. Motivo: ${reason}`,
        created_at: now,
      };

      return {
        ...o,
        estado: 'REEMBOLSADO',
        reembolso: refundRecord,
        historico: [historyLog, ...o.historico],
        updated_at: now,
      };
    }));

    notifyUsers(orderId, target.numero, 'REEMBOLSADO', `Reembolso de ${amount.toLocaleString('pt-AO')} Kz processado via ${refundType}.`);
    addToast('success', 'Reembolso Processado', `Reembolso no valor de ${amount.toLocaleString('pt-AO')} Kz concluído.`);
    return true;
  };

  const getOrderByIdOrNumber = (identifier: string): Order | undefined => {
    return orders.find(o => o.id === identifier || o.numero === identifier || o.sub_encomendas.some(s => s.numero_sub_pedido === identifier));
  };

  const getFilteredOrders = (options: OrderFilterOptions): Order[] => {
    return orders.filter(order => {
      // Estado filter
      if (options.estado && options.estado !== 'TODOS') {
        if (order.estado !== options.estado) return false;
      }

      // Search Query filter (number, client name, phone, email, product)
      if (options.searchQuery && options.searchQuery.trim() !== '') {
        const query = options.searchQuery.toLowerCase().trim();
        const matchesNum = order.numero.toLowerCase().includes(query);
        const matchesClient = order.cliente_nome.toLowerCase().includes(query);
        const matchesPhone = order.cliente_telefone.includes(query);
        const matchesEmail = order.cliente_email.toLowerCase().includes(query);
        const matchesProduct = order.sub_encomendas.some(sub => 
          sub.items.some(i => i.product_name.toLowerCase().includes(query))
        );
        const matchesSubNum = order.sub_encomendas.some(sub => sub.numero_sub_pedido.toLowerCase().includes(query));

        if (!matchesNum && !matchesClient && !matchesPhone && !matchesEmail && !matchesProduct && !matchesSubNum) {
          return false;
        }
      }

      // Store filter (if vendor view)
      if (options.storeId) {
        const belongsToStore = order.sub_encomendas.some(sub => sub.store_id === options.storeId);
        if (!belongsToStore) return false;
      }

      // Cliente filter
      if (options.clienteId) {
        if (order.cliente_id !== options.clienteId) return false;
      }

      // Province filter
      if (options.provincia && options.provincia !== 'TODAS') {
        if (order.morada.province !== options.provincia) return false;
      }

      // Payment method filter
      if (options.metodoPagamento && options.metodoPagamento !== 'TODOS') {
        if (order.metodo_pagamento !== options.metodoPagamento) return false;
      }

      return true;
    });
  };

  // Vendor analytics
  const getVendorStats = (storeId?: string): VendorOrderStats => {
    const relevantOrders = storeId
      ? orders.filter(o => o.sub_encomendas.some(sub => sub.store_id === storeId))
      : orders;

    const totalEncomendas = relevantOrders.length;
    const novasEncomendas = relevantOrders.filter(o => o.estado === 'AGUARDANDO_CONFIRMACAO' || o.estado === 'PENDENTE').length;
    const emPreparacao = relevantOrders.filter(o => o.estado === 'EM_PREPARACAO' || o.estado === 'CONFIRMADO').length;
    const emTransito = relevantOrders.filter(o => o.estado === 'EM_TRANSITO' || o.estado === 'PRONTO_PARA_ENVIO').length;
    const concluidas = relevantOrders.filter(o => o.estado === 'ENTREGUE').length;
    const canceladas = relevantOrders.filter(o => o.estado === 'CANCELADO' || o.estado === 'REEMBOLSADO').length;

    const valorVendidoKz = relevantOrders
      .filter(o => o.estado === 'ENTREGUE' || o.estado === 'EM_TRANSITO' || o.estado === 'EM_PREPARACAO' || o.estado === 'CONFIRMADO')
      .reduce((sum, o) => sum + o.total, 0);

    const taxaCancelamentoPercent = totalEncomendas > 0 ? (canceladas / totalEncomendas) * 100 : 0;
    const ticketMedioKz = totalEncomendas > 0 ? valorVendidoKz / (totalEncomendas - canceladas || 1) : 0;

    return {
      totalEncomendas,
      novasEncomendas,
      emPreparacao,
      emTransito,
      concluidas,
      canceladas,
      valorVendidoKz,
      taxaCancelamentoPercent: Math.round(taxaCancelamentoPercent * 10) / 10,
      ticketMedioKz: Math.round(ticketMedioKz),
    };
  };

  // Admin platform analytics
  const getAdminStats = (): AdminOrderStats => {
    const totalEncomendas = orders.length;
    const receitaGeralKz = orders
      .filter(o => o.estado !== 'CANCELADO')
      .reduce((acc, o) => acc + o.total, 0);

    const entregues = orders.filter(o => o.estado === 'ENTREGUE').length;
    const taxaEntregaSucessoPercent = totalEncomendas > 0 ? (entregues / totalEncomendas) * 100 : 0;

    const encomendasPorEstado: Record<OrderStatus, number> = {
      PENDENTE: 0,
      AGUARDANDO_CONFIRMACAO: 0,
      CONFIRMADO: 0,
      EM_PREPARACAO: 0,
      PRONTO_PARA_ENVIO: 0,
      EM_TRANSITO: 0,
      ENTREGUE: 0,
      CANCELADO: 0,
      REEMBOLSADO: 0,
    };

    const encomendasPorProvincia: Record<string, number> = {};
    const storeMap: Record<string, { storeName: string; totalOrders: number; totalRevenueKz: number }> = {};

    orders.forEach(o => {
      encomendasPorEstado[o.estado] = (encomendasPorEstado[o.estado] || 0) + 1;

      const prov = o.morada.province || 'Outra';
      encomendasPorProvincia[prov] = (encomendasPorProvincia[prov] || 0) + 1;

      o.sub_encomendas.forEach(sub => {
        if (!storeMap[sub.store_id]) {
          storeMap[sub.store_id] = { storeName: sub.store_name, totalOrders: 0, totalRevenueKz: 0 };
        }
        storeMap[sub.store_id].totalOrders += 1;
        if (o.estado !== 'CANCELADO') {
          storeMap[sub.store_id].totalRevenueKz += sub.total;
        }
      });
    });

    const encomendasPorLoja = Object.entries(storeMap).map(([storeId, data]) => ({
      storeId,
      storeName: data.storeName,
      totalOrders: data.totalOrders,
      totalRevenueKz: data.totalRevenueKz,
    })).sort((a, b) => b.totalRevenueKz - a.totalRevenueKz);

    return {
      totalEncomendas,
      receitaGeralKz,
      taxaEntregaSucessoPercent: Math.round(taxaEntregaSucessoPercent * 10) / 10,
      encomendasPorEstado,
      encomendasPorProvincia,
      encomendasPorLoja,
    };
  };

  // CSV Export Function
  const exportOrdersToCSV = (filteredOrders: Order[]) => {
    const headers = [
      'Numero Encomenda',
      'Data',
      'Cliente',
      'Email',
      'Telefone',
      'Provincia',
      'Municipio',
      'Estado',
      'Metodo Pagamento',
      'Metodo Entrega',
      'Subtotal (Kz)',
      'Desconto (Kz)',
      'Entrega (Kz)',
      'Total (Kz)',
      'Lojas'
    ];

    const rows = filteredOrders.map(o => [
      `"${o.numero}"`,
      `"${new Date(o.created_at).toLocaleDateString('pt-AO')}"`,
      `"${o.cliente_nome}"`,
      `"${o.cliente_email}"`,
      `"${o.cliente_telefone}"`,
      `"${o.morada.province}"`,
      `"${o.morada.municipality}"`,
      `"${o.estado}"`,
      `"${o.metodo_pagamento}"`,
      `"${o.metodo_entrega}"`,
      o.subtotal,
      o.desconto,
      o.valor_entrega,
      o.total,
      `"${o.sub_encomendas.map(s => s.store_name).join('; ')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `ZUNGA_Relatorio_Encomendas_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('success', 'Relatório Exportado', 'Ficheiro CSV descarregado com sucesso.');
  };

  // PDF Printable Invoice Generator
  const generateInvoicePDF = (order: Order) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      addToast('error', 'Bloqueador de Popups', 'Permita popups no navegador para gerar a fatura em PDF.');
      return;
    }

    const itemsHtml = order.sub_encomendas.flatMap(sub => 
      sub.items.map(item => `
        <tr style="border-bottom: 1px solid #E2E8F0;">
          <td style="padding: 10px 12px;">
            <div style="font-weight: bold; font-size: 12px; color: #0F172A;">${item.product_name}</div>
            <div style="font-size: 10px; color: #64748B;">SKU: ${item.product_sku || 'N/A'} • Loja: ${item.store_name}</div>
          </td>
          <td style="padding: 10px 12px; text-align: center; font-size: 12px; font-weight: bold;">${item.quantidade}</td>
          <td style="padding: 10px 12px; text-align: right; font-size: 12px;">${item.preco.toLocaleString('pt-AO')} Kz</td>
          <td style="padding: 10px 12px; text-align: right; font-size: 12px; font-weight: bold; color: #FF6B00;">${item.subtotal.toLocaleString('pt-AO')} Kz</td>
        </tr>
      `)
    ).join('');

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Fatura Proforma - ${order.numero} - ZUNGA</title>
        <style>
          body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #1E293B; margin: 0; padding: 40px; background: #fff; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #FF6B00; padding-bottom: 20px; margin-bottom: 24px; }
          .logo { font-size: 28px; font-weight: 900; color: #FF6B00; letter-spacing: -1px; }
          .slogan { font-size: 10px; font-weight: bold; color: #64748B; text-transform: uppercase; letter-spacing: 1px; }
          .invoice-details { text-align: right; }
          .invoice-title { font-size: 20px; font-weight: 900; color: #0F172A; text-transform: uppercase; }
          .badge { display: inline-block; padding: 4px 10px; background: #10B981; color: white; border-radius: 12px; font-size: 10px; font-weight: bold; text-transform: uppercase; margin-top: 4px; }
          .section-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 24px; }
          .box { background: #F8FAFC; border: 1px solid #E2E8F0; padding: 16px; border-radius: 12px; }
          .box-title { font-size: 11px; font-weight: bold; color: #64748B; text-transform: uppercase; margin-bottom: 8px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
          th { background: #0F172A; color: white; padding: 10px 12px; text-align: left; font-size: 11px; font-weight: bold; text-transform: uppercase; }
          .totals { width: 300px; margin-left: auto; background: #F8FAFC; padding: 16px; border-radius: 12px; border: 1px solid #E2E8F0; }
          .row { display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 6px; }
          .row.grand-total { font-size: 16px; font-weight: 900; color: #FF6B00; border-top: 2px solid #E2E8F0; padding-top: 8px; margin-top: 8px; }
          .footer { margin-top: 40px; text-align: center; font-size: 10px; color: #94A3B8; border-top: 1px solid #E2E8F0; padding-top: 16px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="logo">ZUNGA</div>
            <div class="slogan">Comprar. Vender. Crescer.</div>
            <div style="font-size: 11px; color: #475569; margin-top: 8px;">Marketplace Oficial de Angola • Luanda, Angola</div>
          </div>
          <div class="invoice-details">
            <div class="invoice-title">FATURA / RECIBO</div>
            <div style="font-weight: bold; font-size: 14px; margin-top: 4px;">${order.numero}</div>
            <div style="font-size: 11px; color: #64748B;">Data: ${new Date(order.created_at).toLocaleDateString('pt-AO')}</div>
            <div class="badge">${order.estado}</div>
          </div>
        </div>

        <div class="section-grid">
          <div class="box">
            <div class="box-title">Dados do Cliente</div>
            <div style="font-weight: bold; font-size: 13px;">${order.cliente_nome}</div>
            <div style="font-size: 11px; color: #475569; margin-top: 4px;">Email: ${order.cliente_email}</div>
            <div style="font-size: 11px; color: #475569;">Telefone: ${order.cliente_telefone}</div>
          </div>

          <div class="box">
            <div class="box-title">Morada de Entrega</div>
            <div style="font-weight: bold; font-size: 12px;">${order.morada.recipientName}</div>
            <div style="font-size: 11px; color: #475569; margin-top: 4px;">
              ${order.morada.street}, ${order.morada.neighborhood}<br/>
              ${order.morada.municipality}, ${order.morada.province} - Angola<br/>
              Ref: ${order.morada.referencePoint || 'N/A'}
            </div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Descrição do Item</th>
              <th style="text-align: center;">Qtd</th>
              <th style="text-align: right;">Preço Unit.</th>
              <th style="text-align: right;">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <div class="totals">
          <div class="row"><span>Subtotal:</span><span>${order.subtotal.toLocaleString('pt-AO')} Kz</span></div>
          <div class="row"><span>Desconto:</span><span>-${order.desconto.toLocaleString('pt-AO')} Kz</span></div>
          <div class="row"><span>Taxa de Envio:</span><span>${order.valor_entrega.toLocaleString('pt-AO')} Kz</span></div>
          <div class="row grand-total"><span>Total Geral:</span><span>${order.total.toLocaleString('pt-AO')} Kz</span></div>
        </div>

        <div style="margin-top: 24px; padding: 12px; background: #FFF7ED; border: 1px solid #FFEDD5; border-radius: 8px; font-size: 11px; color: #9A3412;">
          <strong>Método de Pagamento:</strong> ${order.metodo_pagamento.toUpperCase()} | <strong>Método de Entrega:</strong> ${order.metodo_entrega.replace(/_/g, ' ')}
        </div>

        <div class="footer">
          Documento emitido eletronicamente pela Plataforma ZUNGA • Processado por computador.
        </div>

        <script>
          window.onload = function() { window.print(); }
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
  };

  return (
    <OrderContext.Provider value={{
      orders,
      notifications,
      unreadNotificationCount,
      markNotificationAsRead,
      markAllNotificationsAsRead,
      createOrderFromCheckout,
      updateOrderStatus,
      cancelOrder,
      processRefund,
      getOrderByIdOrNumber,
      getFilteredOrders,
      getVendorStats,
      getAdminStats,
      exportOrdersToCSV,
      generateInvoicePDF,
    }}>
      {children}
    </OrderContext.Provider>
  );
};

export const useOrders = () => {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error('useOrders must be used within an OrderProvider');
  }
  return context;
};
