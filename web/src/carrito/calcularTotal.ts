export interface ItemCarrito {
  precio: number;
  cantidad: number;
  descuento?: number;
}

const FACTOR_REDONDEO = 100;

export function calcularTotal(items: ItemCarrito[]): number {
  for (const item of items) {
    if (item.cantidad < 0) {
      throw new Error('Cantidad inválida');
    }

    const descuento = item.descuento ?? 0;
    if (descuento < 0 || descuento > 1) {
      throw new Error('Descuento inválido');
    }
  }

  const total = items.reduce((acumulado, item) => {
    const descuento = item.descuento ?? 0;
    return acumulado + item.precio * item.cantidad * (1 - descuento);
  }, 0);

  // Number.EPSILON evita perder un centavo en empates como 1.035.
  return Math.round((total + Number.EPSILON) * FACTOR_REDONDEO) / FACTOR_REDONDEO;
}
