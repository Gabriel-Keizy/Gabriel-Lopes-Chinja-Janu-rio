import { Address, DeliveryMethodType, PaymentMethodType } from './checkout';

export type OrderStatus =
  | 'PENDENTE'
  | 'AGUARDANDO_CONFIRMACAO'
  | 'CONFIRMADO'
  | 'EM_PREPARACAO'
  | 'PRONTO_PARA_ENVIO'
  | 'EM_TRANSITO'
  | 'ENTREGUE'
  | 'CANCELADO'
  | 'REEMBOLSADO';

export type RefundType = 'total' | 'parcial' | 'credito_carteira' | 'estorno';

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  product_sku?: string;
  product_image: string;
  store_id: string;
  store_name: string;
  quantidade: number;
  preco: number;
  subtotal: number;
}

export interface SubOrder {
  id: string;
  numero_sub_pedido: string; // e.g. ZNG-2026-000045-A
  store_id: string;
  store_name: string;
  store_phone?: string;
  store_province?: string;
  estado: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  valor_entrega: number;
  total: number;
  observacoes_vendedor?: string;
  updated_at: string;
}

export interface OrderHistoryLog {
  id: string;
  order_id: string;
  estado_anterior?: OrderStatus;
  novo_estado: OrderStatus;
  utilizador_id: string;
  utilizador_nome: string;
  utilizador_tipo: 'CLIENTE' | 'VENDEDOR' | 'ADMIN' | 'SISTEMA';
  observacao: string;
  created_at: string;
}

export interface OrderNotification {
  id: string;
  order_id: string;
  user_id: string;
  user_type: 'CLIENTE' | 'VENDEDOR' | 'ADMIN';
  titulo: string;
  mensagem: string;
  lida: boolean;
  created_at: string;
}

export interface OrderRefundRecord {
  id: string;
  order_id: string;
  tipo: RefundType;
  valor: number;
  motivo: string;
  processado_por: string;
  created_at: string;
}

export interface Order {
  id: string;
  numero: string; // e.g. ZNG-2026-000001
  cliente_id: string;
  cliente_nome: string;
  cliente_email: string;
  cliente_telefone: string;
  morada: Address;
  subtotal: number;
  desconto: number;
  valor_entrega: number;
  total: number;
  estado: OrderStatus;
  metodo_pagamento: PaymentMethodType;
  metodo_entrega: DeliveryMethodType;
  dados_pagamento?: {
    telefone_mcx?: string;
    comprovativo_nome?: string;
    comprovativo_url?: string;
    banco_origem?: string;
  };
  sub_encomendas: SubOrder[];
  historico: OrderHistoryLog[];
  notificacoes: OrderNotification[];
  reembolso?: OrderRefundRecord;
  observacoes_gerais?: string;
  created_at: string;
  updated_at: string;
}

export interface OrderFilterOptions {
  estado?: OrderStatus | 'TODOS';
  searchQuery?: string;
  dataInicio?: string;
  dataFim?: string;
  storeId?: string;
  clienteId?: string;
  provincia?: string;
  metodoPagamento?: PaymentMethodType | 'TODOS';
}

export interface VendorOrderStats {
  totalEncomendas: number;
  novasEncomendas: number;
  emPreparacao: number;
  emTransito: number;
  concluidas: number;
  canceladas: number;
  valorVendidoKz: number;
  taxaCancelamentoPercent: number;
  ticketMedioKz: number;
}

export interface AdminOrderStats {
  totalEncomendas: number;
  receitaGeralKz: number;
  taxaEntregaSucessoPercent: number;
  encomendasPorEstado: Record<OrderStatus, number>;
  encomendasPorProvincia: Record<string, number>;
  encomendasPorLoja: Array<{ storeId: string; storeName: string; totalOrders: number; totalRevenueKz: number }>;
}
