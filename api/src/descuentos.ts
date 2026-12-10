/**
 * Calcula el descuento mayorista de un pedido.
 * @param cantidad - Unidades del pedido. Debe ser un entero positivo.
 * @returns 0.1 desde 10 unidades inclusive; 0 en otro caso.
 * @throws {RangeError} Si la cantidad no es un entero positivo.
 */
export function calcularDescuento(cantidad: number): number {
  if (!Number.isInteger(cantidad) || cantidad <= 0) {
    throw new RangeError('La cantidad debe ser un entero positivo');
  }

  return cantidad >= 10 ? 0.1 : 0;
}
