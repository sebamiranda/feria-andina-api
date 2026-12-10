import { db } from '../db.js';

export interface Producto {
  id: number;
  cooperativaId: number;
  nombre: string;
  precio: number;
  stock: number;
}

export interface Cooperativa {
  id: number;
  nombre: string;
}

export const COOPERATIVAS: Cooperativa[] = [
  { id: 1, nombre: 'Tejedoras de Purmamarca' },
  { id: 2, nombre: 'Queseros de Tilcara' },
  { id: 3, nombre: 'Artesanos de Humahuaca' },
  { id: 4, nombre: 'Cooperativa recién creada' },
];

const PRODUCTOS_INICIALES: Producto[] = [
  { id: 1, cooperativaId: 1, nombre: 'Poncho de llama', precio: 45000, stock: 3 },
  { id: 2, cooperativaId: 1, nombre: 'Bufanda de alpaca', precio: 18000, stock: 0 },
  { id: 3, cooperativaId: 2, nombre: 'Queso de cabra', precio: 9500, stock: 12 },
  { id: 4, cooperativaId: 3, nombre: 'Vasija de cerámica', precio: 22000, stock: 5 },
  { id: 5, cooperativaId: 3, nombre: 'Máscara de carnaval', precio: 31000, stock: 0 },
];

export const TAMANO_PAGINA = 20;

interface FilaProducto {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
}

// Lo que consume el catálogo: sin cooperativaId, que el front no usa.
export type ProductoCatalogo = Pick<Producto, 'id' | 'nombre' | 'precio' | 'stock'>;

export function existeCooperativa(id: number): boolean {
  const fila = db.prepare('SELECT 1 AS existe FROM cooperativas WHERE id = ?').get(id);
  return fila !== undefined;
}

// Devuelve solo las columnas que consume el front: id, nombre, precio y stock.
// Las consultas van parametrizadas: nunca se interpola entrada en el SQL.
export function productosDeCooperativa(
  cooperativaId: number,
  pagina: number,
  precioMax?: number,
): ProductoCatalogo[] {
  const desde = (pagina - 1) * TAMANO_PAGINA;
  const limite = precioMax ?? null;

  const filas = db
    .prepare(
      `SELECT id, nombre, precio, stock
         FROM productos
        WHERE cooperativa_id = ?
          AND (? IS NULL OR precio <= ?)
        ORDER BY id
        LIMIT ? OFFSET ?`,
    )
    .all(cooperativaId, limite, limite, TAMANO_PAGINA, desde) as unknown as FilaProducto[];

  return filas.map((fila) => ({
    id: fila.id,
    nombre: fila.nombre,
    precio: fila.precio,
    stock: fila.stock,
  }));
}

export function crearProducto(datos: Omit<Producto, 'id'>): Producto {
  const resultado = db
    .prepare(
      `INSERT INTO productos (cooperativa_id, nombre, precio, stock)
       VALUES (?, ?, ?, ?)`,
    )
    .run(datos.cooperativaId, datos.nombre, datos.precio, datos.stock);

  return { id: Number(resultado.lastInsertRowid), ...datos };
}

export function borrarProducto(id: number): boolean {
  const resultado = db.prepare('DELETE FROM productos WHERE id = ?').run(id);
  return resultado.changes > 0;
}

export function reiniciarDatos(): void {
  db.exec('DELETE FROM pedido_items; DELETE FROM pedidos; DELETE FROM productos; DELETE FROM cooperativas;');

  const insertarCooperativa = db.prepare(
    'INSERT INTO cooperativas (id, nombre) VALUES (?, ?)',
  );
  for (const cooperativa of COOPERATIVAS) {
    insertarCooperativa.run(cooperativa.id, cooperativa.nombre);
  }

  const insertarProducto = db.prepare(
    `INSERT INTO productos (cooperativa_id, nombre, precio, stock)
     VALUES (?, ?, ?, ?)`,
  );
  for (const producto of PRODUCTOS_INICIALES) {
    insertarProducto.run(
      producto.cooperativaId,
      producto.nombre,
      producto.precio,
      producto.stock,
    );
  }
}

reiniciarDatos();
