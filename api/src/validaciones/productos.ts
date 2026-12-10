import {
  enteroNoNegativoEstricto,
  enteroPositivoEstricto,
  numeroPositivoEstricto,
} from './comun.js';
import type { Producto } from '../datos/productos.js';

export type ProductoNuevo = Omit<Producto, 'id'>;

const MAX_NOMBRE = 120;

// Valida la forma del body. La existencia de la cooperativa se chequea en la
// ruta, porque es una consulta a datos y no una regla de forma.
export function validarProductoNuevo(cuerpo: unknown): ProductoNuevo | null {
  if (typeof cuerpo !== 'object' || cuerpo === null) {
    return null;
  }

  const { cooperativaId, nombre, precio, stock } = cuerpo as Record<string, unknown>;
  const cooperativa = enteroPositivoEstricto(cooperativaId);
  const precioValido = numeroPositivoEstricto(precio);
  const stockValido = stock === undefined ? 0 : enteroNoNegativoEstricto(stock);

  if (cooperativa === null || precioValido === null || stockValido === null) {
    return null;
  }

  if (typeof nombre !== 'string') {
    return null;
  }

  const nombreLimpio = nombre.trim();
  if (nombreLimpio === '' || nombreLimpio.length > MAX_NOMBRE) {
    return null;
  }

  return {
    cooperativaId: cooperativa,
    nombre: nombreLimpio,
    precio: precioValido,
    stock: stockValido,
  };
}
