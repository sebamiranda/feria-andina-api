import { enteroPositivoEstricto, textoNoVacio } from './comun.js';

export interface Comprador {
  nombre: string;
  email: string;
  telefono?: string;
}

export interface ItemPedidoEntrada {
  productoId: number;
  cantidad: number;
}

export interface PedidoEntrada {
  cooperativaId: number;
  comprador: Comprador;
  items: ItemPedidoEntrada[];
}

export type ResultadoValidacion<T> =
  | { ok: true; valor: T }
  | { ok: false; error: string };

const MAX_ITEMS = 50;
const MAX_CANTIDAD = 99;
const MIN_NOMBRE = 2;
const MAX_NOMBRE = 80;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TELEFONO = /^\d{6,20}$/;

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

function error(mensaje: string): { ok: false; error: string } {
  return { ok: false, error: mensaje };
}

function validarComprador(valor: unknown): ResultadoValidacion<Comprador> {
  if (!esObjeto(valor)) {
    return error('comprador inválido');
  }

  const nombre = textoNoVacio(valor.nombre);
  if (nombre === null || nombre.length < MIN_NOMBRE || nombre.length > MAX_NOMBRE) {
    return error('comprador.nombre inválido');
  }

  if (typeof valor.email !== 'string' || !EMAIL.test(valor.email.trim())) {
    return error('comprador.email inválido');
  }

  let telefono: string | undefined;
  if (valor.telefono !== undefined) {
    const texto = textoNoVacio(valor.telefono);
    if (texto === null || !TELEFONO.test(texto)) {
      return error('comprador.telefono inválido');
    }
    telefono = texto;
  }

  return {
    ok: true,
    valor: {
      nombre,
      email: valor.email.trim(),
      ...(telefono === undefined ? {} : { telefono }),
    },
  };
}

export function validarPedido(cuerpo: unknown): ResultadoValidacion<PedidoEntrada> {
  if (!esObjeto(cuerpo)) {
    return error('El cuerpo del pedido es inválido');
  }

  const cooperativaId = enteroPositivoEstricto(cuerpo.cooperativaId);
  if (cooperativaId === null) {
    return error('cooperativaId inválido');
  }

  const comprador = validarComprador(cuerpo.comprador);
  if (!comprador.ok) {
    return comprador;
  }

  if (!Array.isArray(cuerpo.items)) {
    return error('items debe ser un array');
  }

  if (cuerpo.items.length < 1 || cuerpo.items.length > MAX_ITEMS) {
    return error(`items debe tener entre 1 y ${MAX_ITEMS} elementos`);
  }

  const items: ItemPedidoEntrada[] = [];
  const productosVistos = new Set<number>();

  for (const item of cuerpo.items) {
    if (!esObjeto(item)) {
      return error('items contiene un elemento inválido');
    }

    const productoId = enteroPositivoEstricto(item.productoId);
    if (productoId === null) {
      return error('items[].productoId inválido');
    }

    const cantidad = enteroPositivoEstricto(item.cantidad);
    if (cantidad === null || cantidad > MAX_CANTIDAD) {
      return error(`items[].cantidad debe ser un entero entre 1 y ${MAX_CANTIDAD}`);
    }

    if (productosVistos.has(productoId)) {
      return error('items[].productoId repetido');
    }
    productosVistos.add(productoId);

    // Lista blanca: el cliente solo puede elegir producto y cantidad.
    // `total`, `precioUnitario`, `subtotal` y `nombre` se calculan en el servidor.
    items.push({ productoId, cantidad });
  }

  return {
    ok: true,
    valor: { cooperativaId, comprador: comprador.valor, items },
  };
}
