-- ============================================================
-- Il Forno di Jaume — Esquema Cloudflare D1 (SQLite)
-- ============================================================

CREATE TABLE IF NOT EXISTS available_dates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  service_date TEXT UNIQUE NOT NULL,        -- 'YYYY-MM-DD'
  max_pizzas INTEGER NOT NULL DEFAULT 15,   -- Capacidad máxima de bolas de masa para ese día
  booked_pizzas INTEGER NOT NULL DEFAULT 0, -- Pizzas ya reservadas
  cutoff_hours INTEGER NOT NULL DEFAULT 48, -- Antelación mínima en horas antes de las 20:00 del día
  slots_json TEXT NOT NULL DEFAULT '["20:00 - 20:30","20:30 - 21:00","21:00 - 21:30","21:30 - 22:00"]',
  is_open INTEGER NOT NULL DEFAULT 1,       -- 1 = abierto, 0 = cerrado manualmente
  notes TEXT DEFAULT '',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Preferencias del panel, descuentos, juegos asignados y eventos.
CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value_json TEXT NOT NULL,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS invite_tokens (
  code TEXT PRIMARY KEY,                    -- Ej: 'IFJ-8K2M-9P4Q'
  status TEXT NOT NULL DEFAULT 'active',    -- 'active' | 'used' | 'revoked'
  max_pizzas_allowed INTEGER NOT NULL DEFAULT 4,
  label TEXT DEFAULT '',                    -- Nota interna opcional (ej: 'Cena cuadrilla', 'Amigo X')
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  used_at TEXT,
  used_by_email TEXT,
  order_id TEXT
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,                      -- Ej: 'IFJ-20261220-4821'
  token_code TEXT NOT NULL,
  user_email TEXT NOT NULL,
  user_name TEXT NOT NULL,
  user_phone TEXT DEFAULT '',
  service_date TEXT NOT NULL,
  pickup_slot TEXT NOT NULL,
  items_json TEXT NOT NULL,                 -- JSON con el detalle de cada pizza
  total_pizzas INTEGER NOT NULL,
  total_price REAL NOT NULL DEFAULT 0,
  customer_notes TEXT DEFAULT '',           -- Alergias, instrucciones, etc.
  status TEXT NOT NULL DEFAULT 'confirmed', -- 'confirmed' | 'cancelled'
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (token_code) REFERENCES invite_tokens(code)
);

CREATE INDEX IF NOT EXISTS idx_tokens_status ON invite_tokens(status);
CREATE INDEX IF NOT EXISTS idx_dates_service ON available_dates(service_date);
CREATE INDEX IF NOT EXISTS idx_orders_date ON orders(service_date);
