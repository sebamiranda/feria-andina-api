import { describe, expect, it } from 'vitest';
import { calcularTotal } from './calcularTotal.js';

describe('calcularTotal', () => {
  it('devuelve 0 con el carrito vacío', () => {
    expect(calcularTotal([])).toBe(0);
  });

  it('aplica el descuento y redondea a 2 decimales', () => {
    const total = calcularTotal([{ precio: 199.99, cantidad: 2, descuento: 0.15 }]);

    expect(total).toBe(339.98);
  });

  it('lanza un error si alguna cantidad es negativa', () => {
    expect(() => calcularTotal([{ precio: 100, cantidad: -1 }])).toThrow(
      'Cantidad inválida',
    );
  });
});
