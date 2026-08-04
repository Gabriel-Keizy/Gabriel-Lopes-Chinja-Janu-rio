export type TipoUtilizador = 'CLIENTE' | 'VENDEDOR' | 'ADMIN';

export interface Category {
  id: string;
  nome: string;
  slug: string;
  descricao?: string;
  icone?: string; // Lucide icon identifier
  imagem?: string;
  parent_id?: string | null;
  activo: boolean;
  ordem: number;
  seo_title?: string;
  seo_description?: string;
  subcategories?: Category[];
}

export type ConditionEnum = 'NOVO' | 'SEMI_NOVO' | 'USADO_COMO_NOVO';

export interface Product {
  id: string;
  store_id: string;
  store_name: string;
  category_id: string;
  category_slug: string;
  category_name?: string;
  subcategory_id?: string;
  subcategoryId?: string;
  nome: string;
  slug: string;
  descricao: string;
  sku: string;
  preco: number; // Em Kz (Kwanza)
  preco_promocional?: number;
  stock: number;
  estoque?: number;
  status: 'ACTIVO' | 'INACTIVO' | 'EM_REVISAO' | 'REJEITADO';
  produto_destacado: boolean;
  patrocinado?: boolean;
  imagem_principal: string;
  galeria: string[];
  marca: string;
  linha_produto?: string;
  estado_item: ConditionEnum;
  avaliacao_media: number; // 1.0 - 5.0
  total_avaliacoes: number;
  provincia: string;
  cidade: string;
  vendas_count: number;
  visualizacoes: number;
  created_at: string;
}

export interface Store {
  id: string;
  owner_id: string;
  nome_loja: string;
  slug: string;
  descricao: string;
  biografia?: string;
  logo_url: string;
  banner_url: string;
  provincia: string;
  cidade: string;
  morada?: string;
  telefone?: string;
  whatsapp?: string;
  email?: string;
  instagram?: string;
  facebook?: string;
  avaliacao: number;
  total_avaliacoes?: number;
  verificada: boolean;
  categoria_principal: string;
  total_produtos?: number;
  featured_product_ids?: string[];
  horario_funcionamento?: string;
  ano_fundacao?: string;
  created_at?: string;
}

export interface SearchHistoryItem {
  id: string;
  user_id?: string;
  texto_pesquisa: string;
  created_at: string;
}

export interface SearchTrendItem {
  id: string;
  termo: string;
  total_pesquisas: number;
  categoria_sugerida?: string;
  ultima_pesquisa?: string;
  tendencia_crescimento?: string;
  tendencia?: string;
}

export type SearchTrend = SearchTrendItem;

export interface SearchFilterState {
  query: string;
  categoryId: string;
  subcategoryId: string;
  storeId: string;
  marca: string;
  minPrice: number | null;
  maxPrice: number | null;
  estadoItem: string; // 'TODOS' | 'NOVO' | 'SEMI_NOVO' | 'USADO_COMO_NOVO'
  apenasPromocao: boolean;
  emEstoque: boolean;
  minRating: number; // 0 to 5
  provincia: string;
  cidade: string;
  sortBy: 'relevancia' | 'recentes' | 'mais_vendidos' | 'maior_avaliacao' | 'menor_preco' | 'maior_preco' | 'maior_desconto';
}

export interface SearchAnalyticsStats {
  totalPesquisasHoje: number;
  categoriasMaisVisitadas: { id: string; nome: string; acessos: number }[];
  produtosMaisProcurados: { id: string; nome: string; buscas: number }[];
  termosMaisPesquisados: { termo: string; count: number }[];
  pesquisasSemResultado: { termo: string; count: number; data: string }[];
  taxaConversaoPesquisa: number;
}
