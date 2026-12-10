import { db } from '../db.js';
import { COOPERATIVAS, reiniciarDatos } from './semilla.js';

export type { Cooperativa } from './semilla.js';
export { COOPERATIVAS, reiniciarDatos };

export interface Producto {
  id: number;
  cooperativaId: number;
  nombre: string;
  precio: number;
  stock: number;
}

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

reiniciarDatos();
