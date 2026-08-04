-- =========================================================================
-- MARKETPLACE ZUNGA - CORE DATABASE SCHEMA (POSTGRESQL / SUPABASE)
-- Slogan: "Comprar. Vender. Crescer."
-- Tabelas Core: USERS, STORES, CATEGORIES, PRODUCTS
-- =========================================================================

-- 1. EXTENSÕES
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. ENUMS REQUISITADOS
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'tipo_utilizador_enum') THEN
        CREATE TYPE public.tipo_utilizador_enum AS ENUM ('CLIENTE', 'VENDEDOR', 'ADMIN');
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'estado_utilizador_enum') THEN
        CREATE TYPE public.estado_utilizador_enum AS ENUM ('ACTIVO', 'SUSPENSO', 'PENDENTE');
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'estado_loja_enum') THEN
        CREATE TYPE public.estado_loja_enum AS ENUM ('ACTIVO', 'PENDENTE', 'SUSPENSO');
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'status_produto_enum') THEN
        CREATE TYPE public.status_produto_enum AS ENUM ('ACTIVO', 'INACTIVO', 'EM_REVISAO', 'REJEITADO');
    END IF;
END $$;

-- 3. TRIGGER REUTILIZÁVEL PARA UPDATED_AT
CREATE OR REPLACE FUNCTION public.trigger_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =========================================================================
-- TABELA 1: USERS
-- Armazena utilizadores autenticados (Clientes, Vendedores e Administradores).
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    telefone VARCHAR(50),
    foto_url TEXT DEFAULT 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
    tipo_utilizador public.tipo_utilizador_enum NOT NULL DEFAULT 'CLIENTE',
    estado public.estado_utilizador_enum NOT NULL DEFAULT 'ACTIVO',
    email_verificado BOOLEAN NOT NULL DEFAULT FALSE,
    ultimo_login TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

DROP TRIGGER IF EXISTS trg_users_updated_at ON public.users;
CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON public.users
    FOR EACH ROW EXECUTE FUNCTION public.trigger_set_updated_at();

-- =========================================================================
-- TABELA 2: STORES
-- Lojas criadas por vendedores (Relacionamento 1 Vendedor -> 1 Loja).
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.stores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
    nome_loja VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    descricao TEXT,
    logo_url TEXT,
    banner_url TEXT,
    telefone VARCHAR(50),
    email VARCHAR(255),
    endereco TEXT,
    provincia VARCHAR(100) DEFAULT 'Luanda',
    cidade VARCHAR(100) DEFAULT 'Luanda',
    estado_loja public.estado_loja_enum NOT NULL DEFAULT 'PENDENTE',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

DROP TRIGGER IF EXISTS trg_stores_updated_at ON public.stores;
CREATE TRIGGER trg_stores_updated_at
    BEFORE UPDATE ON public.stores
    FOR EACH ROW EXECUTE FUNCTION public.trigger_set_updated_at();

-- =========================================================================
-- TABELA 3: CATEGORIES
-- Categorias e subcategorias de produtos com suporte a parent_id recursivo.
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    parent_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    icone TEXT,
    ordem INTEGER DEFAULT 0,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

DROP TRIGGER IF EXISTS trg_categories_updated_at ON public.categories;
CREATE TRIGGER trg_categories_updated_at
    BEFORE UPDATE ON public.categories
    FOR EACH ROW EXECUTE FUNCTION public.trigger_set_updated_at();

-- =========================================================================
-- TABELA 4: PRODUCTS
-- Produtos publicados pelos vendedores no marketplace.
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
    category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
    nome VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    descricao TEXT,
    sku VARCHAR(100) UNIQUE,
    preco DECIMAL(12,2) NOT NULL CHECK (preco >= 0),
    preco_promocional DECIMAL(12,2) CHECK (preco_promocional IS NULL OR preco_promocional >= 0),
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    peso DECIMAL(8,2) DEFAULT 0.00,
    altura DECIMAL(8,2) DEFAULT 0.00,
    largura DECIMAL(8,2) DEFAULT 0.00,
    comprimento DECIMAL(8,2) DEFAULT 0.00,
    status public.status_produto_enum NOT NULL DEFAULT 'EM_REVISAO',
    produto_destacado BOOLEAN NOT NULL DEFAULT FALSE,
    visualizacoes INTEGER NOT NULL DEFAULT 0 CHECK (visualizacoes >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at
    BEFORE UPDATE ON public.products
    FOR EACH ROW EXECUTE FUNCTION public.trigger_set_updated_at();

-- =========================================================================
-- ÍNDICES DE ALTA PERFORMANCE
-- =========================================================================
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_tipo_estado ON public.users(tipo_utilizador, estado);

CREATE INDEX IF NOT EXISTS idx_stores_owner_id ON public.stores(owner_id);
CREATE INDEX IF NOT EXISTS idx_stores_slug ON public.stores(slug);
CREATE INDEX IF NOT EXISTS idx_stores_estado ON public.stores(estado_loja);

CREATE INDEX IF NOT EXISTS idx_categories_slug ON public.categories(slug);
CREATE INDEX IF NOT EXISTS idx_categories_parent_id ON public.categories(parent_id);

CREATE INDEX IF NOT EXISTS idx_products_store_id ON public.products(store_id);
CREATE INDEX IF NOT EXISTS idx_products_category_id ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_slug ON public.products(slug);
CREATE INDEX IF NOT EXISTS idx_products_nome ON public.products(nome);
CREATE INDEX IF NOT EXISTS idx_products_status ON public.products(status);

-- =========================================================================
-- ROW LEVEL SECURITY (RLS) & POLÍTICAS DE ACESSO
-- =========================================================================
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- POLÍTICAS DA TABELA USERS
CREATE POLICY "users_self_read" ON public.users 
    FOR SELECT USING (id = auth.uid() OR auth.role() = 'service_role');

CREATE POLICY "users_admin_all" ON public.users 
    FOR ALL USING (
        EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND tipo_utilizador = 'ADMIN')
    );

-- POLÍTICAS DA TABELA STORES
CREATE POLICY "stores_public_read" ON public.stores 
    FOR SELECT USING (estado_loja = 'ACTIVO' AND deleted_at IS NULL);

CREATE POLICY "stores_vendor_manage" ON public.stores 
    FOR ALL USING (owner_id = auth.uid());

CREATE POLICY "stores_admin_all" ON public.stores 
    FOR ALL USING (
        EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND tipo_utilizador = 'ADMIN')
    );

-- POLÍTICAS DA TABELA CATEGORIES
CREATE POLICY "categories_public_read" ON public.categories 
    FOR SELECT USING (activo = TRUE AND deleted_at IS NULL);

CREATE POLICY "categories_admin_all" ON public.categories 
    FOR ALL USING (
        EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND tipo_utilizador = 'ADMIN')
    );

-- POLÍTICAS DA TABELA PRODUCTS
CREATE POLICY "products_public_read" ON public.products 
    FOR SELECT USING (status = 'ACTIVO' AND deleted_at IS NULL);

CREATE POLICY "products_vendor_manage" ON public.products 
    FOR ALL USING (
        EXISTS (SELECT 1 FROM public.stores WHERE id = products.store_id AND owner_id = auth.uid())
    );

CREATE POLICY "products_admin_all" ON public.products 
    FOR ALL USING (
        EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND tipo_utilizador = 'ADMIN')
    );
