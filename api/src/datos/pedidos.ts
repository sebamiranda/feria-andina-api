import { db } from '../db.js';

export interface ProductoParaPedido {
  id: number;
  cooperativaId: number;
  nombre: string;
  precio: number;
  stock: number;
}

export interface Comprador {
  nombre: string;
  email: string;
  telefono?: string;
}

export interface PedidoItem {
  productoId: number;
  nombre: string;
  precioUnitario: number;
  cantidad: number;
  subtotal: number;
}

export interface Pedido {
  id: number;
  cooperativaId: number;
  comprador: Comprador;
  items: PedidoItem[];
  total: number;
  estado: string;
  creadoEn: string;
  actualizadoEn: string;
}

export interface DatosPedido {
  cooperativaId: number;
  comprador: Comprador;
  items: PedidoItem[];
  total: number;
  estado: string;
  creadoEn: string;
  actualizadoEn: string;
}

interface FilaProducto {
  id: number;
  cooperativa_id: number;
  nombre: string;
  precio: number;
  stock: number;
}

// Solo las columnas necesarias para armar el pedido.
export function buscarProductoParaPedido(id: number): ProductoParaPedido | undefined {
  const fila = db
    .prepare('SELECT id, cooperativa_id, nombre, precio, stock FROM productos WHERE id = ?')
    .get(id) as unknown as FilaProducto | undefined;

  if (fila === undefined) {
    return undefined;
  }

  return {
    id: fila.id,
    cooperativaId: fila.cooperativa_id,
    nombre: fila.nombre,
    precio: fila.precio,
    stock: fila.stock,
  };
}

export function guardarPedido(datos: DatosPedido): Pedido {
  db.exec('BEGIN');

  try {
    const resultado = db
      .prepare(
        `INSERT INTO pedidos (
           cooperativa_id, comprador_nombre, comprador_email, comprador_telefono,
           total, estado, creado_en, actualizado_en
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        datos.cooperativaId,
        datos.comprador.nombre,
        datos.comprador.email,
        datos.comprador.telefono ?? null,
        datos.total,
        datos.estado,
        datos.creadoEn,
        datos.actualizadoEn,
      );

    const id = Number(resultado.lastInsertRowid);
    const insertarItem = db.prepare(
      `INSERT INTO pedido_items (
         pedido_id, producto_id, nombre, precio_unitario, cantidad, subtotal
       ) VALUES (?, ?, ?, ?, ?, ?)`,
    );

    for (const item of datos.items) {
      insertarItem.run(
        id,
        item.productoId,
        item.nombre,
        item.precioUnitario,
        item.cantidad,
        item.subtotal,
      );
    }

    db.exec('COMMIT');

    return { id, ...datos };
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
