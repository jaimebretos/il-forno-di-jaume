CREATE TABLE IF NOT EXISTS fattoria_prizes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  owner TEXT NOT NULL,
  user_email TEXT,
  prize_label TEXT NOT NULL,
  demo INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  redeemed_at INTEGER,
  redeemed_by TEXT
);
CREATE INDEX IF NOT EXISTS idx_fattoria_prizes_owner ON fattoria_prizes(owner, created_at DESC);

CREATE TABLE IF NOT EXISTS fattoria_audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  owner TEXT NOT NULL,
  event_type TEXT NOT NULL,
  detail_json TEXT NOT NULL,
  ip_hash TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_fattoria_audit_created ON fattoria_audit_log(created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_fattoria_guest_claim_once ON fattoria_audit_log(owner)
  WHERE event_type = 'guest_claimed';
