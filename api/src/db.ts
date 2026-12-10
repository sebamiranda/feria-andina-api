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

  CREATE TABLE IF NOT EXISTS pedidos (
    id INTEGER PRIMARY KEY,
    cooperativa_id INTEGER NOT NULL REFERENCES cooperativas(id),
    comprador_nombre TEXT NOT NULL,
    comprador_email TEXT NOT NULL,
    comprador_telefono TEXT,
    total REAL NOT NULL CHECK (total >= 0),
    estado TEXT NOT NULL DEFAULT 'pendiente',
    creado_en TEXT NOT NULL,
    actualizado_en TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS pedido_items (
    id INTEGER PRIMARY KEY,
    pedido_id INTEGER NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
    producto_id INTEGER NOT NULL REFERENCES productos(id),
    nombre TEXT NOT NULL,
    precio_unitario REAL NOT NULL CHECK (precio_unitario > 0),
    cantidad INTEGER NOT NULL CHECK (cantidad BETWEEN 1 AND 99),
    subtotal REAL NOT NULL CHECK (subtotal >= 0)
  );

  CREATE INDEX IF NOT EXISTS idx_pedidos_cooperativa
    ON pedidos (cooperativa_id);

  CREATE INDEX IF NOT EXISTS idx_pedido_items_pedido
    ON pedido_items (pedido_id);
`);
