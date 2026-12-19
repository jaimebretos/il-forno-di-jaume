-- FATTORIA_DB. Esta tabla no participa en pedidos, premios ni invitaciones.
CREATE TABLE IF NOT EXISTS aventura_partidas (
  owner TEXT PRIMARY KEY NOT NULL,
  revision INTEGER NOT NULL,
  partida TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
