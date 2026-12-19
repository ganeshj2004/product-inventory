-- =============================================================================
-- Product Inventory Management System - PostgreSQL Schema
-- Compatible with PostgreSQL 14+ and Supabase PostgreSQL
-- =============================================================================

CREATE TABLE IF NOT EXISTS products (
    id BIGSERIAL PRIMARY KEY,
    product_name VARCHAR(255) NOT NULL,
    sku VARCHAR(100) NOT NULL UNIQUE,
    category VARCHAR(150) NOT NULL,
    stock_qty INTEGER NOT NULL CHECK (stock_qty >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Enforce case-insensitive uniqueness on SKU across the entire table
CREATE UNIQUE INDEX IF NOT EXISTS idx_products_sku_lower
    ON products (LOWER(sku));

-- Performance indexes for search, filtering, low-stock queries, and sorting
CREATE INDEX IF NOT EXISTS idx_products_category
    ON products (category);

CREATE INDEX IF NOT EXISTS idx_products_category_lower
    ON products (LOWER(category));

CREATE INDEX IF NOT EXISTS idx_products_stock_qty
    ON products (stock_qty);

CREATE INDEX IF NOT EXISTS idx_products_low_stock
    ON products (stock_qty)
    WHERE stock_qty < 10;

CREATE INDEX IF NOT EXISTS idx_products_created_at_desc
    ON products (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_products_name_lower
    ON products (LOWER(product_name));

-- Trigger function to automatically maintain updated_at timestamp
CREATE OR REPLACE FUNCTION update_products_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_products_updated_at ON products;

CREATE TRIGGER trg_products_updated_at
    BEFORE UPDATE ON products
    FOR EACH ROW
    EXECUTE FUNCTION update_products_updated_at();
