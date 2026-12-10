// Redondeo a dos decimales con la misma regla que el carrito del front.
// Sumar Number.EPSILON corrige los empates que en binario quedan por debajo
// (por ejemplo 1.005 y 2.675).
export function redondear2(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

export interface ItemCalculable {
  precioUnitario: number;
  cantidad: number;
}

export function calcularTotal(items: readonly ItemCalculable[]): number {
  const suma = items.reduce(
    (acumulado, item) => acumulado + item.precioUnitario * item.cantidad,
    0,
  );

  return redondear2(suma);
}
