-- Esquema de la base de datos del portafolio (Postgres / Neon).
-- Cómo aplicarlo:
--   1. Abre el SQL Editor de tu proyecto Neon en el dashboard de Vercel.
--   2. Pega y ejecuta este archivo.
--   O por terminal: psql "$DATABASE_URL" -f db/schema.sql

CREATE TABLE IF NOT EXISTS contact_messages (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  project_type TEXT,
  budget TEXT,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS contact_messages_created_at_idx
  ON contact_messages (created_at DESC);
