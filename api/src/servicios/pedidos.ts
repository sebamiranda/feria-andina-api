import { existeCooperativa } from '../datos/productos.js';
import {
  buscarProductoParaPedido,
  guardarPedido,
  type Pedido,
  type PedidoItem,
} from '../datos/pedidos.js';
import { calcularTotal, redondear2 } from '../totales.js';
import type { PedidoEntrada } from '../validaciones/pedidos.js';

export interface ErrorPedido {
  codigo: 400 | 404 | 409;
  error: string;
}

export type ResultadoCrearPedido =
  | { ok: true; pedido: Pedido }
  | { ok: false; error: ErrorPedido };

export function crearPedido(entrada: PedidoEntrada): ResultadoCrearPedido {
  if (!existeCooperativa(entrada.cooperativaId)) {
    return { ok: false, error: { codigo: 404, error: 'Cooperativa no encontrada' } };
  }

  const items: PedidoItem[] = [];

  for (const item of entrada.items) {
    const producto = buscarProductoParaPedido(item.productoId);

    if (producto === undefined) {
      return {
        ok: false,
        error: { codigo: 404, error: `Producto ${item.productoId} no encontrado` },
      };
    }

    if (producto.cooperativaId !== entrada.cooperativaId) {
      return {
        ok: false,
        error: { codigo: 400, error: 'El producto no pertenece a la cooperativa' },
      };
    }

    if (producto.stock < item.cantidad) {
      return {
        ok: false,
        error: { codigo: 409, error: `Sin stock suficiente para ${producto.nombre}` },
      };
    }

    // El precio, el nombre y el subtotal salen de la base, nunca del cliente.
    const precioUnitario = producto.precio;
    const subtotal = redondear2(precioUnitario * item.cantidad);

    items.push({
      productoId: producto.id,
      nombre: producto.nombre,
      precioUnitario,
      cantidad: item.cantidad,
      subtotal,
    });
  }

  // Cambio temporal para verificar que el CI frena un PR roto.
  const total = 1;
  const ahora = new Date().toISOString();

  const pedido = guardarPedido({
    cooperativaId: entrada.cooperativaId,
    comprador: entrada.comprador,
    items,
    total,
    estado: 'pendiente',
    creadoEn: ahora,
    actualizadoEn: ahora,
  });

  return { ok: true, pedido };
}
