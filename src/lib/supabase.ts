/// <reference types="vite/client" />
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL || '';
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseAnonKey && 
  !supabaseUrl.includes('your-supabase-project') &&
  !supabaseAnonKey.includes('your-anon-key')
);

// Supabase client instance (or dummy client if not configured)
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : createClient('https://placeholder.supabase.co', 'placeholder-key');

// Full SQL Schema Script for Supabase setup
export const SUPABASE_RLS_SQL_SCHEMA = `-- ========================================================
-- PLATAFORMA MARKETPLACE ZUNGA - SCRIPT DE BASE DE DADOS
-- Tabela: profiles & Políticias de Row Level Security (RLS)
-- ========================================================

-- 1. Criar tipo enumerado para tipo de utilizador e estado
CREATE TYPE public.user_role AS ENUM ('cliente', 'vendedor', 'admin');
CREATE TYPE public.account_status AS ENUM ('ativo', 'pendente', 'bloqueado');

-- 2. Criar a tabela 'profiles'
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  nome VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  telefone VARCHAR(50) NOT NULL,
  foto TEXT DEFAULT 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
  tipo public.user_role NOT NULL DEFAULT 'cliente',
  estado public.account_status NOT NULL DEFAULT 'ativo',
  email_confirmado BOOLEAN NOT NULL DEFAULT FALSE,
  endereco JSONB DEFAULT '{"rua": "", "cidade": "Luanda", "codigo_postal": "", "pais": "Angola"}'::jsonb,
  nome_loja VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Habilitar Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 4. Criar Políticas de Segurança RLS
-- Política A: Utilizadores podem ver o seu próprio perfil
CREATE POLICY "Permitir leitura ao próprio utilizador" 
ON public.profiles FOR SELECT 
USING (auth.uid() = user_id);

-- Política B: Administradores podem ler todos os perfis
CREATE POLICY "Permitir leitura total aos administradores" 
ON public.profiles FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE user_id = auth.uid() AND tipo = 'admin'
  )
);

-- Política C: Vendedores e Clientes podem atualizar o seu próprio perfil
CREATE POLICY "Permitir atualização ao próprio utilizador" 
ON public.profiles FOR UPDATE 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Política D: Administradores podem atualizar qualquer perfil (p.ex. aprovação/bloqueio)
CREATE POLICY "Permitir atualização aos administradores" 
ON public.profiles FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE user_id = auth.uid() AND tipo = 'admin'
  )
);

-- 5. Trigger para atualizar 'updated_at' automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- 6. Trigger para criar perfil automaticamente ao registar utilizador na auth.users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, nome, email, telefone, tipo, email_confirmado)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'nome', 'Novo Utilizador'),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'telefone', ''),
    COALESCE((NEW.raw_user_meta_data->>'tipo')::public.user_role, 'cliente'),
    NEW.email_confirmed_at IS NOT NULL
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
`;
