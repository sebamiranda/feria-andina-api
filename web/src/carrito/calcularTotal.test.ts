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

  it('no pierde un centavo en empates de redondeo', () => {
    const total = calcularTotal([{ precio: 1.15, cantidad: 1, descuento: 0.1 }]);

    expect(total).toBe(1.04);
  });

  it('acepta los límites del descuento: 0 y 1', () => {
    expect(calcularTotal([{ precio: 100, cantidad: 1, descuento: 0 }])).toBe(100);
    expect(calcularTotal([{ precio: 100, cantidad: 1, descuento: 1 }])).toBe(0);
  });

  it('lanza un error si alguna cantidad es negativa', () => {
    expect(() => calcularTotal([{ precio: 100, cantidad: -1 }])).toThrow(
      'Cantidad inválida',
    );
  });

  it('lanza un error si el descuento está fuera de [0, 1]', () => {
    expect(() =>
      calcularTotal([{ precio: 100, cantidad: 1, descuento: 1.5 }]),
    ).toThrow('Descuento inválido');
    expect(() =>
      calcularTotal([{ precio: 100, cantidad: 1, descuento: -0.2 }]),
    ).toThrow('Descuento inválido');
  });
});
