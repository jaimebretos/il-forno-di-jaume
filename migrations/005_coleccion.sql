-- Solo FATTORIA_DB. Ningún enlace con reservas, premios, granjas o aventura.
CREATE TABLE IF NOT EXISTS coleccion_partidas (
  owner TEXT NOT NULL,
  temporada TEXT NOT NULL,
  revision INTEGER NOT NULL CHECK (revision > 0),
  partida TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (owner, temporada)
);

-- Una ventana reutilizable por cuenta. No almacena IP, correo ni token.
CREATE TABLE IF NOT EXISTS coleccion_limites (
  owner TEXT PRIMARY KEY NOT NULL,
  ventana INTEGER NOT NULL,
  usadas INTEGER NOT NULL CHECK (usadas > 0)
);
