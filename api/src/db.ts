import { DatabaseSync } from 'node:sqlite';

// SQLite embebido en Node (sin dependencias externas).
// Por defecto vive en memoria, para tests y para no ensuciar el repo.
// Para persistir, se define DB_PATH con la ruta a un archivo.
export const db = new DatabaseSync(process.env.DB_PATH ?? ':memory:');

db.exec(`
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS cooperativas (
    id INTEGER PRIMARY KEY,
    nombre TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS productos (
    id INTEGER PRIMARY KEY,
    cooperativa_id INTEGER NOT NULL REFERENCES cooperativas(id),
    nombre TEXT NOT NULL,
    precio REAL NOT NULL CHECK (precio > 0),
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0)
  );

  CREATE INDEX IF NOT EXISTS idx_productos_cooperativa
    ON productos (cooperativa_id);
`);
