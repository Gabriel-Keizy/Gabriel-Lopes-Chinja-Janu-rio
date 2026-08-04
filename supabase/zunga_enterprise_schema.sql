-- =========================================================================
-- MARKETPLACE ZUNGA - ENTERPRISE DATABASE ARCHITECTURE (POSTGRESQL & SUPABASE)
-- Slogan: "Comprar. Vender. Crescer."
-- Autor: Arquitecto de Dados Enterprise & DBA Sénior
-- Data: 2026-07-27
-- 
-- TABELAS INCLUÍDAS (16 TABELAS):
-- 1. users
-- 2. stores
-- 3. categories
-- 4. products
-- 5. product_images
-- 6. carts
-- 7. cart_items
-- 8. orders
-- 9. order_items
-- 10. addresses
-- 11. reviews
-- 12. favorites
-- 13. banners
-- 14. notifications
-- 15. search_history
-- 16. search_trends
-- =========================================================================

-- 1. EXTENSÕES & CONFIGURAÇÃO INICIAL
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- 2. ENUMS REQUISITADOS
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'tipo_utilizador') THEN
        CREATE TYPE public.tipo_utilizador AS ENUM ('CLIENTE', 'VENDEDOR', 'ADMIN');
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'estado_utilizador') THEN
        CREATE TYPE public.estado_utilizador AS ENUM ('ACTIVO', 'SUSPENSO', 'PENDENTE');
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'estado_loja') THEN
        CREATE TYPE public.estado_loja AS ENUM ('ACTIVO', 'PENDENTE', 'SUSPENSO');
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'status_produto') THEN
        CREATE TYPE public.status_produto AS ENUM ('ACTIVO', 'INACTIVO', 'EM_REVISAO', 'REJEITADO');
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'estado_pedido') THEN
        CREATE TYPE public.estado_pedido AS ENUM (
            'PENDENTE', 
            'AGUARDANDO_CONFIRMACAO', 
            'CONFIRMADO', 
            'EM_PREPARACAO', 
            'PRONTO_PARA_ENVIO', 
            'EM_TRANSITO', 
            'ENTREGUE', 
            'CANCELADO', 
            'REEMBOLSADO'
        );
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'metodo_pagamento') THEN
        CREATE TYPE public.metodo_pagamento AS ENUM ('TRANSFERENCIA', 'PAGAMENTO_ENTREGA', 'MCX_EXPRESS', 'ZUNGA_PAY');
    END IF;
END $$;

-- 3. FUNÇÃO TRIGGER UTILITÁRIA DE AUDITORIA (updated_at)
CREATE OR REPLACE FUNCTION public.trigger_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =========================================================================
-- TABELA 1: USERS
-- Armazena utilizadores autenticados e perfis do sistema ZUNGA.
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    telefone VARCHAR(50),
    foto_url TEXT DEFAULT 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
    tipo_utilizador public.tipo_utilizador NOT NULL DEFAULT 'CLIENTE',
    estado public.estado_utilizador NOT NULL DEFAULT 'ACTIVO',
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
-- Lojas virtuais criadas por vendedores (Relacionamento 1 Vendedor -> 1 Loja).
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
    estado_loja public.estado_loja NOT NULL DEFAULT 'PENDENTE',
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
-- Hierarquia de categorias do marketplace ZUNGA.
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
-- Catálogo global de produtos publicados por vendedores.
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
    status public.status_produto NOT NULL DEFAULT 'EM_REVISAO',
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
-- TABELA 5: PRODUCT_IMAGES
-- Galeria multimédia de imagens por produto.
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.product_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    url TEXT NOT NULL,
    principal BOOLEAN NOT NULL DEFAULT FALSE,
    ordem INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =========================================================================
-- TABELA 6: CARTS
-- Carrinho de compras ativo de cada utilizador.
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.carts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_carts_updated_at ON public.carts;
CREATE TRIGGER trg_carts_updated_at
    BEFORE UPDATE ON public.carts
    FOR EACH ROW EXECUTE FUNCTION public.trigger_set_updated_at();

-- =========================================================================
-- TABELA 7: CART_ITEMS
-- Itens individuais adicionados ao carrinho de compras.
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.cart_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cart_id UUID NOT NULL REFERENCES public.carts(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    quantidade INTEGER NOT NULL DEFAULT 1 CHECK (quantidade > 0),
    preco_unitario DECIMAL(12,2) NOT NULL CHECK (preco_unitario >= 0),
    subtotal DECIMAL(12,2) GENERATED ALWAYS AS (quantidade * preco_unitario) STORED,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_cart_product UNIQUE (cart_id, product_id)
);

DROP TRIGGER IF EXISTS trg_cart_items_updated_at ON public.cart_items;
CREATE TRIGGER trg_cart_items_updated_at
    BEFORE UPDATE ON public.cart_items
    FOR EACH ROW EXECUTE FUNCTION public.trigger_set_updated_at();

-- =========================================================================
-- TABELA 8: ORDERS
-- Encomendas e transações de compras finalizadas.
-- Supports Parent Orders (ex: ZNG-2026-000045) and Sub-Orders (ex: ZNG-2026-000045-A).
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    numero VARCHAR(100) NOT NULL UNIQUE,
    cliente_id UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
    morada_id UUID REFERENCES public.addresses(id) ON DELETE SET NULL,
    parent_order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
    subtotal DECIMAL(12,2) NOT NULL CHECK (subtotal >= 0),
    desconto DECIMAL(12,2) NOT NULL DEFAULT 0.00 CHECK (desconto >= 0),
    valor_entrega DECIMAL(12,2) NOT NULL DEFAULT 0.00 CHECK (valor_entrega >= 0),
    total DECIMAL(12,2) NOT NULL CHECK (total >= 0),
    estado public.estado_pedido NOT NULL DEFAULT 'PENDENTE',
    metodo_pagamento public.metodo_pagamento NOT NULL DEFAULT 'TRANSFERENCIA',
    metodo_entrega VARCHAR(100) DEFAULT 'local_express',
    observacoes TEXT,
    reembolso_tipo VARCHAR(50),
    reembolso_valor DECIMAL(12,2),
    reembolso_motivo TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

DROP TRIGGER IF EXISTS trg_orders_updated_at ON public.orders;
CREATE TRIGGER trg_orders_updated_at
    BEFORE UPDATE ON public.orders
    FOR EACH ROW EXECUTE FUNCTION public.trigger_set_updated_at();

-- =========================================================================
-- TABELA 9: ORDER_ITEMS
-- Produtos específicos contidos em cada pedido (multivendor).
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
    store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE RESTRICT,
    quantidade INTEGER NOT NULL CHECK (quantidade > 0),
    preco DECIMAL(12,2) NOT NULL CHECK (preco >= 0),
    subtotal DECIMAL(12,2) GENERATED ALWAYS AS (quantidade * preco) STORED,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =========================================================================
-- TABELA 9B: ORDER_HISTORY (CENTRO DE HISTÓRICO & AUDITORIA)
-- Regista o ciclo de vida completo de alterações de estado de cada encomenda.
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.order_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    estado_anterior public.estado_pedido,
    novo_estado public.estado_pedido NOT NULL,
    utilizador_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    observacao TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =========================================================================
-- TABELA 9C: ORDER_NOTIFICATIONS (NOTIFICAÇÕES AUTOMÁTICAS)
-- Notificações em tempo real sobre eventos de encomenda.
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.order_notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    titulo VARCHAR(255) NOT NULL,
    mensagem TEXT NOT NULL,
    lida BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =========================================================================
-- TABELA 10: ADDRESSES
-- Moradas de entrega e faturação dos clientes.
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.addresses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    nome VARCHAR(255) NOT NULL,
    telefone VARCHAR(50) NOT NULL,
    endereco TEXT NOT NULL,
    provincia VARCHAR(100) NOT NULL DEFAULT 'Luanda',
    cidade VARCHAR(100) NOT NULL DEFAULT 'Luanda',
    referencia TEXT,
    principal BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_addresses_updated_at ON public.addresses;
CREATE TRIGGER trg_addresses_updated_at
    BEFORE UPDATE ON public.addresses
    FOR EACH ROW EXECUTE FUNCTION public.trigger_set_updated_at();

-- =========================================================================
-- TABELA 11: REVIEWS
-- Avaliações e pontuações de produtos dadas pelos clientes (1 a 5 estrelas).
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    nota INTEGER NOT NULL CHECK (nota >= 1 AND nota <= 5),
    comentario TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_user_product_review UNIQUE (user_id, product_id)
);

DROP TRIGGER IF EXISTS trg_reviews_updated_at ON public.reviews;
CREATE TRIGGER trg_reviews_updated_at
    BEFORE UPDATE ON public.reviews
    FOR EACH ROW EXECUTE FUNCTION public.trigger_set_updated_at();

-- =========================================================================
-- TABELA 12: FAVORITES
-- Lista de desejos / produtos favoritos salvos pelo cliente.
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.favorites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_user_product_favorite UNIQUE (user_id, product_id)
);

-- =========================================================================
-- TABELA 13: BANNERS
-- Banners publicitários e destaques promocionais na homepage.
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.banners (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    titulo VARCHAR(255) NOT NULL,
    imagem_url TEXT NOT NULL,
    link TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    ordem INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_banners_updated_at ON public.banners;
CREATE TRIGGER trg_banners_updated_at
    BEFORE UPDATE ON public.banners
    FOR EACH ROW EXECUTE FUNCTION public.trigger_set_updated_at();

-- =========================================================================
-- TABELA 14: NOTIFICATIONS
-- Notificações do sistema enviadas para utilizadores.
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    titulo VARCHAR(255) NOT NULL,
    mensagem TEXT NOT NULL,
    lida BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =========================================================================
-- TABELA 15: SEARCH_HISTORY
-- Histórico de termos pesquisados individualmente por cada utilizador.
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.search_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    termo_busca VARCHAR(255) NOT NULL,
    resultados_encontrados INTEGER DEFAULT 0 CHECK (resultados_encontrados >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =========================================================================
-- TABELA 16: SEARCH_TRENDS
-- Agregação e tendências globais de termos mais pesquisados na ZUNGA.
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.search_trends (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    termo VARCHAR(255) NOT NULL UNIQUE,
    total_buscas INTEGER NOT NULL DEFAULT 1 CHECK (total_buscas >= 0),
    tendencia_alta BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_search_trends_updated_at ON public.search_trends;
CREATE TRIGGER trg_search_trends_updated_at
    BEFORE UPDATE ON public.search_trends
    FOR EACH ROW EXECUTE FUNCTION public.trigger_set_updated_at();

-- =========================================================================
-- 4. ÍNDICES DE ALTA PERFORMANCE
-- Otimização de consultas frequentes para escalabilidade do marketplace.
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

-- Índice GIN para Busca Full-Text Search (FTS) em Português
CREATE INDEX IF NOT EXISTS idx_products_fts ON public.products 
USING GIN (
    to_tsvector('portuguese', coalesce(nome, '') || ' ' || coalesce(descricao, ''))
);

-- Índices GIN com pg_trgm para buscas de termos parciais e insensíveis a maiúsculas (ILIKE %termo%)
CREATE INDEX IF NOT EXISTS idx_products_nome_trgm ON public.products USING GIN (nome public.gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_products_descricao_trgm ON public.products USING GIN (descricao public.gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_product_images_product_id ON public.product_images(product_id);

CREATE INDEX IF NOT EXISTS idx_carts_user_id ON public.carts(user_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_cart_id ON public.cart_items(cart_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_product_id ON public.cart_items(product_id);

CREATE INDEX IF NOT EXISTS idx_orders_cliente_id ON public.orders(cliente_id);
CREATE INDEX IF NOT EXISTS idx_orders_numero_pedido ON public.orders(numero_pedido);
CREATE INDEX IF NOT EXISTS idx_orders_estado ON public.orders(estado);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON public.order_items(product_id);
CREATE INDEX IF NOT EXISTS idx_order_items_store_id ON public.order_items(store_id);

CREATE INDEX IF NOT EXISTS idx_addresses_user_id ON public.addresses(user_id);

CREATE INDEX IF NOT EXISTS idx_reviews_product_id ON public.reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_reviews_user_id ON public.reviews(user_id);

CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON public.favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_product_id ON public.favorites(product_id);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id_lida ON public.notifications(user_id, lida);

CREATE INDEX IF NOT EXISTS idx_search_history_user_id ON public.search_history(user_id);
CREATE INDEX IF NOT EXISTS idx_search_history_termo ON public.search_history(termo_busca);

CREATE INDEX IF NOT EXISTS idx_search_trends_termo ON public.search_trends(termo);
CREATE INDEX IF NOT EXISTS idx_search_trends_total_buscas ON public.search_trends(total_buscas DESC);

-- =========================================================================
-- 5. SEGURANÇA E ROW LEVEL SECURITY (RLS)
-- Isolamento rigoroso entre Cliente, Vendedor e Administrador.
-- =========================================================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.search_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.search_trends ENABLE ROW LEVEL SECURITY;

-- POLÍTICAS: USERS
CREATE POLICY "users_self_read" ON public.users FOR SELECT USING (id = auth.uid() OR auth.role() = 'service_role');
CREATE POLICY "users_admin_all" ON public.users FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND tipo_utilizador = 'ADMIN')
);

-- POLÍTICAS: STORES
CREATE POLICY "stores_public_read" ON public.stores FOR SELECT USING (estado_loja = 'ACTIVO' AND deleted_at IS NULL);
CREATE POLICY "stores_vendor_manage" ON public.stores FOR ALL USING (owner_id = auth.uid());
CREATE POLICY "stores_admin_all" ON public.stores FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND tipo_utilizador = 'ADMIN')
);

-- POLÍTICAS: CATEGORIES
CREATE POLICY "categories_public_read" ON public.categories FOR SELECT USING (activo = TRUE AND deleted_at IS NULL);
CREATE POLICY "categories_admin_all" ON public.categories FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND tipo_utilizador = 'ADMIN')
);

-- POLÍTICAS: PRODUCTS
CREATE POLICY "products_public_read" ON public.products FOR SELECT USING (status = 'ACTIVO' AND deleted_at IS NULL);
CREATE POLICY "products_vendor_manage" ON public.products FOR ALL USING (
    EXISTS (SELECT 1 FROM public.stores WHERE id = products.store_id AND owner_id = auth.uid())
);
CREATE POLICY "products_admin_all" ON public.products FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND tipo_utilizador = 'ADMIN')
);

-- POLÍTICAS: PRODUCT IMAGES
CREATE POLICY "product_images_public_read" ON public.product_images FOR SELECT USING (TRUE);
CREATE POLICY "product_images_vendor_manage" ON public.product_images FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.products p 
        JOIN public.stores s ON p.store_id = s.id 
        WHERE p.id = product_images.product_id AND s.owner_id = auth.uid()
    )
);

-- POLÍTICAS: CARTS & CART ITEMS
CREATE POLICY "carts_owner_all" ON public.carts FOR ALL USING (user_id = auth.uid());
CREATE POLICY "cart_items_owner_all" ON public.cart_items FOR ALL USING (
    EXISTS (SELECT 1 FROM public.carts WHERE id = cart_items.cart_id AND user_id = auth.uid())
);

-- POLÍTICAS: ORDERS
CREATE POLICY "orders_client_read_create" ON public.orders FOR SELECT USING (cliente_id = auth.uid());
CREATE POLICY "orders_client_insert" ON public.orders FOR INSERT WITH CHECK (cliente_id = auth.uid());
CREATE POLICY "orders_vendor_read" ON public.orders FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM public.order_items oi 
        JOIN public.stores s ON oi.store_id = s.id 
        WHERE oi.order_id = orders.id AND s.owner_id = auth.uid()
    )
);
CREATE POLICY "orders_admin_all" ON public.orders FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND tipo_utilizador = 'ADMIN')
);

-- POLÍTICAS: ORDER ITEMS
CREATE POLICY "order_items_client_read" ON public.order_items FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders WHERE id = order_items.order_id AND cliente_id = auth.uid())
);
CREATE POLICY "order_items_vendor_read" ON public.order_items FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.stores WHERE id = order_items.store_id AND owner_id = auth.uid())
);
CREATE POLICY "order_items_admin_all" ON public.order_items FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND tipo_utilizador = 'ADMIN')
);

-- POLÍTICAS: ADDRESSES
CREATE POLICY "addresses_owner_all" ON public.addresses FOR ALL USING (user_id = auth.uid());

-- POLÍTICAS: REVIEWS
CREATE POLICY "reviews_public_read" ON public.reviews FOR SELECT USING (TRUE);
CREATE POLICY "reviews_owner_manage" ON public.reviews FOR ALL USING (user_id = auth.uid());

-- POLÍTICAS: FAVORITES
CREATE POLICY "favorites_owner_all" ON public.favorites FOR ALL USING (user_id = auth.uid());

-- POLÍTICAS: BANNERS
CREATE POLICY "banners_public_read" ON public.banners FOR SELECT USING (activo = TRUE);
CREATE POLICY "banners_admin_all" ON public.banners FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND tipo_utilizador = 'ADMIN')
);

-- POLÍTICAS: NOTIFICATIONS
CREATE POLICY "notifications_owner_all" ON public.notifications FOR ALL USING (user_id = auth.uid());

-- POLÍTICAS: SEARCH HISTORY & TRENDS
CREATE POLICY "search_history_owner_all" ON public.search_history FOR ALL USING (user_id = auth.uid());
CREATE POLICY "search_trends_public_read" ON public.search_trends FOR SELECT USING (TRUE);

-- =========================================================================
-- 6. VISTAS ANALÍTICAS E RELATÓRIOS (BUSINESS INTELLIGENCE)
-- =========================================================================

-- VISTA 1: TOTAL DE VENDAS
CREATE OR REPLACE VIEW public.vw_total_vendas AS
SELECT 
    DATE_TRUNC('day', o.created_at) AS data_venda,
    COUNT(DISTINCT o.id) AS total_pedidos,
    SUM(o.subtotal) AS faturamento_subtotal,
    SUM(o.desconto) AS total_descontos,
    SUM(o.valor_entrega) AS total_entregas,
    SUM(o.total) AS faturamento_liquido
FROM public.orders o
WHERE o.estado IN ('CONFIRMADO', 'EM_PREPARACAO', 'ENVIADO', 'ENTREGUE')
  AND o.deleted_at IS NULL
GROUP BY DATE_TRUNC('day', o.created_at)
ORDER BY data_venda DESC;

-- VISTA 2: PRODUTOS MAIS VENDIDOS
CREATE OR REPLACE VIEW public.vw_produtos_mais_vendidos AS
SELECT 
    p.id AS product_id,
    p.nome AS produto_nome,
    p.sku,
    s.nome_loja,
    c.nome AS categoria_nome,
    SUM(oi.quantidade) AS quantidade_total_vendida,
    SUM(oi.subtotal) AS receita_total_gerada
FROM public.order_items oi
JOIN public.products p ON oi.product_id = p.id
JOIN public.stores s ON oi.store_id = s.id
JOIN public.categories c ON p.category_id = c.id
JOIN public.orders o ON oi.order_id = o.id
WHERE o.estado IN ('CONFIRMADO', 'EM_PREPARACAO', 'ENVIADO', 'ENTREGUE')
GROUP BY p.id, p.nome, p.sku, s.nome_loja, c.nome
ORDER BY quantidade_total_vendida DESC;

-- VISTA 3: LOJAS COM MAIS VENDAS
CREATE OR REPLACE VIEW public.vw_lojas_mais_vendidas AS
SELECT 
    s.id AS store_id,
    s.nome_loja,
    u.nome AS proprietario_nome,
    COUNT(DISTINCT oi.order_id) AS total_pedidos_atendidos,
    SUM(oi.quantidade) AS total_itens_vendidos,
    SUM(oi.subtotal) AS volume_total_vendas_kz
FROM public.stores s
JOIN public.users u ON s.owner_id = u.id
JOIN public.order_items oi ON s.id = oi.store_id
JOIN public.orders o ON oi.order_id = o.id
WHERE o.estado IN ('CONFIRMADO', 'EM_PREPARACAO', 'ENVIADO', 'ENTREGUE')
GROUP BY s.id, s.nome_loja, u.nome
ORDER BY volume_total_vendas_kz DESC;

-- VISTA 4: UTILIZADORES ACTIVOS
CREATE OR REPLACE VIEW public.vw_utilizadores_activos AS
SELECT 
    u.id,
    u.nome,
    u.email,
    u.tipo_utilizador,
    u.estado,
    u.ultimo_login,
    u.created_at,
    COALESCE(SUM(o.total), 0.00) AS total_gasto_kz
FROM public.users u
LEFT JOIN public.orders o ON u.id = o.cliente_id AND o.estado = 'ENTREGUE'
WHERE u.deleted_at IS NULL
GROUP BY u.id, u.nome, u.email, u.tipo_utilizador, u.estado, u.ultimo_login, u.created_at
ORDER BY u.created_at DESC;

-- VISTA 5: CONVERSÃO DE VENDAS (CARRINHO PARA PEDIDO)
CREATE OR REPLACE VIEW public.vw_conversao_vendas AS
SELECT
    (SELECT COUNT(DISTINCT id) FROM public.carts) AS total_carrinhos_criados,
    (SELECT COUNT(DISTINCT id) FROM public.orders) AS total_pedidos_gerados,
    ROUND(
        (SELECT COUNT(DISTINCT id)::NUMERIC FROM public.orders) / 
        NULLIF((SELECT COUNT(DISTINCT id)::NUMERIC FROM public.carts), 0) * 100, 2
    ) AS taxa_conversao_percentagem;

-- =========================================================================
-- 7. SEED DATA INICIAL
-- Inserção de categorias padrão, utilizador Admin, Lojas e Produtos de demonstração.
-- =========================================================================

-- Inserir Categorias Padrão
INSERT INTO public.categories (nome, slug, icone, ordem) VALUES
('Electrónica', 'electronica', 'Smartphone', 1),
('Moda', 'moda', 'Shirt', 2),
('Casa', 'casa', 'Home', 3),
('Informática', 'informatica', 'Laptop', 4),
('Construção', 'construcao', 'HardHat', 5),
('Automóveis', 'automoveis', 'Car', 6),
('Supermercado', 'supermercado', 'ShoppingBag', 7),
('Saúde', 'saude', 'HeartPulse', 8),
('Agricultura', 'agricultura', 'Sprout', 9)
ON CONFLICT (slug) DO NOTHING;

-- Inserir Utilizador Administrador Padrão
INSERT INTO public.users (id, nome, email, telefone, tipo_utilizador, estado, email_verificado) VALUES
('00000000-0000-0000-0000-000000000001', 'Administrador ZUNGA', 'admin@zunga.co.ao', '+244923000000', 'ADMIN', 'ACTIVO', TRUE)
ON CONFLICT (email) DO NOTHING;

-- Inserir Banners Iniciais
INSERT INTO public.banners (titulo, imagem_url, link, ordem) VALUES
('Grande Feira Tecnológica ZUNGA', 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&q=80&w=1200', '/categoria/electronica', 1),
('Moda e Estilo em Luanda', 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=1200', '/categoria/moda', 2)
ON CONFLICT DO NOTHING;
