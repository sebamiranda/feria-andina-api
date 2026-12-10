import { describe, expect, it } from 'vitest';
import { calcularDescuento } from '../src/descuentos.js';

describe('calcularDescuento', () => {
  it.each([
    [9, 0],
    [10, 0.1],
    [11, 0.1],
  ])('aplica la regla mayorista desde %s unidades', (cantidad, esperado) => {
    expect(calcularDescuento(cantidad)).toBe(esperado);
  });

  it('rechaza una cantidad no positiva o no entera', () => {
    expect(() => calcularDescuento(0)).toThrow(RangeError);
    expect(() => calcularDescuento(-1)).toThrow(RangeError);
    expect(() => calcularDescuento(2.5)).toThrow(RangeError);
  });
});
