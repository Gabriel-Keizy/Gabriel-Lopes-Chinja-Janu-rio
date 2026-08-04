export type UserRole = 'cliente' | 'vendedor' | 'admin';
export type AccountStatus = 'ativo' | 'pendente' | 'bloqueado';

export interface Profile {
  id: string;
  user_id: string;
  nome: string;
  email: string;
  telefone: string;
  foto: string;
  tipo: UserRole;
  estado: AccountStatus;
  email_confirmado: boolean;
  created_at: string;
  updated_at: string;
  // Endereço adicional
  endereco?: {
    rua?: string;
    cidade?: string;
    codigo_postal?: string;
    pais?: string;
  };
  // Dados de loja para Vendedores
  nome_loja?: string;
  descricao_loja?: string;
}

export interface SecurityLog {
  id: string;
  event: string;
  timestamp: string;
  ip: string;
  device: string;
  status: 'sucesso' | 'falha' | 'aviso';
}

export interface SessionInfo {
  id: string;
  device: string;
  browser: string;
  ip: string;
  lastActive: string;
  isCurrent: boolean;
}

export interface AuthError {
  field?: string;
  message: string;
}

export interface RegisterFormData {
  nome: string;
  email: string;
  telefone: string;
  password: string;
  confirmPassword: string;
  tipo: UserRole;
  acceptTerms: boolean;
}

export interface LoginFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}
