export type AngolaProvince =
  | 'Bengo'
  | 'Benguela'
  | 'Bié'
  | 'Cabinda'
  | 'Cuando Cubango'
  | 'Cuanza Norte'
  | 'Cuanza Sul'
  | 'Cunene'
  | 'Huambo'
  | 'Huíla'
  | 'Luanda'
  | 'Lunda Norte'
  | 'Lunda Sul'
  | 'Malanje'
  | 'Moxico'
  | 'Namibe'
  | 'Uíge'
  | 'Zaire';

export const ANGOLA_PROVINCES: AngolaProvince[] = [
  'Bengo',
  'Benguela',
  'Bié',
  'Cabinda',
  'Cuando Cubango',
  'Cuanza Norte',
  'Cuanza Sul',
  'Cunene',
  'Huambo',
  'Huíla',
  'Luanda',
  'Lunda Norte',
  'Lunda Sul',
  'Malanje',
  'Moxico',
  'Namibe',
  'Uíge',
  'Zaire',
];

export const ANGOLA_MUNICIPALITIES: Record<AngolaProvince, string[]> = {
  Luanda: ['Luanda', 'Belas', 'Cacuaco', 'Cazenga', 'Icolo e Bengo', 'Kilamba Kiaxi', 'Quiçama', 'Talatona', 'Viana'],
  Benguela: ['Benguela', 'Baía Farta', 'Balombo', 'Bocoio', 'Caimbambo', 'Catumbela', 'Chongoroi', 'Ganda', 'Lobito', 'Cubal'],
  Huíla: ['Lubango', 'Caconda', 'Cacula', 'Caluquembe', 'Chiange', 'Chibia', 'Chicomba', 'Chipindo', 'Cuvango', 'Humpata', 'Jamba', 'Matala', 'Quilengues', 'Quipungo'],
  Huambo: ['Huambo', 'Bailundo', 'Cáala', 'Catchiungo', 'Ekunha', 'Londuimbali', 'Longonjo', 'Mungo', 'Tchicala Tcholohanga', 'Tchicala', 'Ukuma'],
  Cabinda: ['Cabinda', 'Buco-Zau', 'Cacongo', 'Belize'],
  'Cuanza Sul': ['Sumbe', 'Amboim', 'Cassongue', 'Cela', 'Condé', 'Ebo', 'Libolo', 'Mussende', 'Quibala', 'Quilenda', 'Seles'],
  'Cuanza Norte': ['Ndalatando', 'Ambaca', 'Banga', 'Bolongongo', 'Cambambe', 'Cazengo', 'Golungo Alto', 'Gonguembo', 'Lucala', 'Quiculungo', 'Samba Caju'],
  Bengo: ['Caxito', 'Ambriz', 'Bula Atumba', 'Dande', 'Dembos', 'Nambuangongo', 'Pango Aluquém'],
  Malanje: ['Malanje', 'Cacuso', 'Calandula', 'Cambundi-Catembo', 'Cangandala', 'Cuaba Nzogo', 'Cunda-Dia-Baze', 'Luquembo', 'Marimba', 'Massango', 'Mucari', 'Quela', 'Quirima'],
  Uíge: ['Uíge', 'Alto Cauale', 'Ambuíla', 'Bembe', 'Buengas', 'Bungo', 'Damba', 'Milunga', 'Mucaba', 'Negage', 'Puri', 'Quimbele', 'Quitexe', 'Sanza Pombo', 'Songo'],
  Namibe: ['Moçâmedes', 'Bibala', 'Camucuio', 'Tômbwa', 'Virei'],
  'Lunda Norte': ['Dundo', 'Cambulo', 'Capenda-Camulemba', 'Caungula', 'Chitato', 'Cuango', 'Cuilo', 'Lubalo', 'Lucapa', 'Xá-Muteba'],
  'Lunda Sul': ['Saurimo', 'Cacolo', 'Dala', 'Muconda'],
  Zaire: ['Mbanza Kongo', 'Soyo', 'Noki', 'Nzeto', 'Tomboco', 'Cuimba'],
  Bié: ['Kuito', 'Andulo', 'Camacupa', 'Catabola', 'Chinguar', 'Chitembo', 'Cuemba', 'Cunhinga', 'Nharea'],
  Moxico: ['Luena', 'Alto Zambeze', 'Bundas', 'Camanongue', 'Cameia', 'Lau', 'Luchazes', 'Lau-Balando', 'Moxico'],
  'Cuando Cubango': ['Menongue', 'Calai', 'Cuangar', 'Cuchi', 'Cuito Cuanavale', 'Dirico', 'Mavinga', 'Nancova', 'Rivungo'],
  Cunene: ['Ondjiva', 'Cahama', 'Curoca', 'Cuanhama', 'Namacunde', 'Ombadja'],
};

export interface CustomerIdentification {
  isGuest: boolean;
  name: string;
  email: string;
  phone: string;
  createAccountAfterCheckout: boolean;
}

export interface Address {
  id: string;
  recipientName: string;
  phone: string;
  province: AngolaProvince;
  municipality: string;
  commune?: string;
  neighborhood: string;
  street: string;
  referencePoint: string;
  postalCode?: string;
  isDefault: boolean;
}

export type DeliveryMethodType = 'pickup' | 'local_express' | 'national_courier';

export interface DeliveryOption {
  id: DeliveryMethodType;
  title: string;
  subtitle: string;
  estimatedDays: string;
  baseCost: number;
  badge?: string;
}

export type PaymentMethodType =
  | 'mcx'
  | 'pay_on_delivery'
  | 'bank_transfer'
  | 'zungapay'
  | 'unitel_money'
  | 'ekwanza'
  | 'card'
  | 'paypal';

export interface PaymentOptionInfo {
  id: PaymentMethodType;
  title: string;
  description: string;
  isMvp: boolean;
  badge?: string;
  iconName: string;
}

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

export interface OrderItemRecord {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  product_image: string;
  store_id: string;
  store_name: string;
  quantidade: number;
  preco: number;
  subtotal: number;
}

export interface StoreOrderGroup {
  store_id: string;
  store_name: string;
  store_province: string;
  items: OrderItemRecord[];
  subtotal: number;
  delivery_fee: number;
  estimated_delivery: string;
}

export interface OrderRecord {
  id: string;
  numero_pedido: string;
  cliente_id?: string;
  cliente_nome: string;
  cliente_email: string;
  cliente_telefone: string;
  criar_conta_pos_compra?: boolean;
  morada: Address;
  metodo_entrega: DeliveryMethodType;
  metodo_pagamento: PaymentMethodType;
  dados_pagamento?: {
    telefone_mcx?: string;
    comprovativo_nome?: string;
    comprovativo_url?: string;
    banco_origem?: string;
  };
  subtotal: number;
  desconto: number;
  entrega: number;
  total: number;
  estado: OrderStatus;
  lojas: StoreOrderGroup[];
  data_criacao: string;
  data_actualizacao: string;
}
