-- Solo FATTORIA_DB, después de 005. Reaplicar conserva la configuración y los totales.
CREATE TABLE IF NOT EXISTS coleccion_campanas (
  temporada TEXT NOT NULL,
  codigo TEXT NOT NULL,
  destacado TEXT NOT NULL,
  activa INTEGER NOT NULL DEFAULT 0 CHECK (activa IN (0,1)),
  inicio INTEGER,
  fin INTEGER,
  revision INTEGER NOT NULL DEFAULT 0,
  solicitudes INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (temporada, codigo),
  UNIQUE (temporada, destacado),
  CHECK ((activa=0 AND inicio IS NULL AND fin IS NULL) OR
    (inicio IS NOT NULL AND fin IS NOT NULL AND inicio<fin))
);
INSERT INTO coleccion_campanas(temporada,codigo,destacado) VALUES
  ('T1','CASO01','S1-02'), ('T1','CASO02','S1-03'), ('T1','CASO03','S1-05'),
  ('T1','CASO04','S1-07'), ('T1','CASO05','S1-19'), ('T1','CASO06','S1-21')
ON CONFLICT(temporada,codigo) DO NOTHING;

CREATE TABLE IF NOT EXISTS coleccion_canjes (
  owner TEXT NOT NULL,
  temporada TEXT NOT NULL,
  codigo TEXT NOT NULL,
  resultado TEXT NOT NULL,
  creado INTEGER NOT NULL,
  PRIMARY KEY (owner, temporada, codigo),
  FOREIGN KEY (temporada,codigo) REFERENCES coleccion_campanas(temporada,codigo)
);
CREATE INDEX IF NOT EXISTS canjes_campana ON coleccion_canjes(temporada,codigo);

-- Contadores opcionales sin sesiones ni relación con las dos tablas anteriores.
CREATE TABLE IF NOT EXISTS bottega_metricas (
  evento TEXT PRIMARY KEY NOT NULL CHECK (evento IN ('receta_abierta','sin_resultados')),
  total INTEGER NOT NULL CHECK (total>0)
);
