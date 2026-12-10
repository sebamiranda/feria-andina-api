import { describe, expect, it } from 'vitest';
import { calcularTotal, redondear2 } from '../src/totales.js';

describe('redondear2', () => {
  it.each([
    [1.005, 1.01],
    [2.675, 2.68],
    [0.1 + 0.2, 0.3],
    [10, 10],
    [10.994, 10.99],
    [10.995, 11],
  ])('redondea %s a %s', (valor, esperado) => {
    expect(redondear2(valor)).toBe(esperado);
  });
});

describe('calcularTotal', () => {
  it('suma precio por cantidad y redondea una sola vez', () => {
    expect(
      calcularTotal([
        { precioUnitario: 9500, cantidad: 2 },
        { precioUnitario: 18000, cantidad: 1 },
      ]),
    ).toBe(37000);
  });

  it('evita el error de coma flotante en el total', () => {
    expect(
      calcularTotal([
        { precioUnitario: 0.1, cantidad: 1 },
        { precioUnitario: 0.2, cantidad: 1 },
      ]),
    ).toBe(0.3);
  });

  it('redondea el empate exacto hacia arriba', () => {
    expect(calcularTotal([{ precioUnitario: 1.005, cantidad: 1 }])).toBe(1.01);
  });

  it('con lista vacía devuelve 0', () => {
    expect(calcularTotal([])).toBe(0);
  });
});
