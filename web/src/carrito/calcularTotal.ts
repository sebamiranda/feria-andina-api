export interface ItemCarrito {
  precio: number;
  cantidad: number;
  descuento?: number;
}

export function calcularTotal(items: ItemCarrito[]): number {
  for (const item of items) {
    if (item.cantidad < 0) {
      throw new Error("Cantidad inválida");
    }
  }

  const total = items.reduce((acumulado, item) => {
    const descuento = item.descuento ?? 0;
    return acumulado + item.precio * item.cantidad * (1 - descuento);
  }, 0);

  return Math.round(total * 100) / 100;
}
