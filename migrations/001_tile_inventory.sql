-- Additive schema for Tile Inventory. Safe to re-run (IF NOT EXISTS).
-- No pricing / financial columns.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS admin_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('owner', 'assistant')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT admin_profiles_username_key UNIQUE (username)
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL REFERENCES admin_profiles(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT admin_sessions_token_hash_key UNIQUE (token_hash)
);

CREATE INDEX IF NOT EXISTS idx_admin_sessions_admin ON admin_sessions (admin_id);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires ON admin_sessions (expires_at);

CREATE TABLE IF NOT EXISTS tile_designs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  design_code TEXT NOT NULL,
  size TEXT NOT NULL CHECK (size IN ('25x40', '40x40', '30x60', '60x60', '60x120')),
  cartons_in_stock INTEGER NOT NULL DEFAULT 0 CHECK (cartons_in_stock >= 0),
  low_stock_threshold INTEGER NOT NULL DEFAULT 10 CHECK (low_stock_threshold >= 0),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT tile_designs_design_code_key UNIQUE (design_code)
);

CREATE INDEX IF NOT EXISTS idx_tile_designs_code ON tile_designs (design_code);

CREATE TABLE IF NOT EXISTS sales (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  design_id UUID NOT NULL REFERENCES tile_designs(id),
  design_code TEXT NOT NULL,
  size TEXT NOT NULL,
  cartons_sold INTEGER NOT NULL CHECK (cartons_sold > 0),
  recorded_by_admin_id UUID REFERENCES admin_profiles(id) ON DELETE SET NULL,
  recorded_by_username TEXT NOT NULL,
  sold_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sales_sold_at ON sales (sold_at DESC);

CREATE TABLE IF NOT EXISTS stock_movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  design_id UUID REFERENCES tile_designs(id) ON DELETE SET NULL,
  design_code TEXT NOT NULL,
  size TEXT NOT NULL,
  delta_cartons INTEGER NOT NULL,
  movement_type TEXT NOT NULL CHECK (
    movement_type IN ('sale', 'restock', 'manual_adjustment', 'create', 'delete')
  ),
  note TEXT,
  recorded_by_admin_id UUID REFERENCES admin_profiles(id) ON DELETE SET NULL,
  recorded_by_username TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_stock_movements_created ON stock_movements (created_at DESC);

CREATE TABLE IF NOT EXISTS login_rate_limits (
  username_key TEXT PRIMARY KEY,
  attempt_count INTEGER NOT NULL DEFAULT 0,
  window_start TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
