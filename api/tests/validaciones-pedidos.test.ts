import { describe, expect, it } from 'vitest';
import { validarPedido } from '../src/validaciones/pedidos.js';

const comprador = { nombre: 'Ana Quispe', email: 'ana@ejemplo.com' };

function cuerpo(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    cooperativaId: 2,
    comprador,
    items: [{ productoId: 3, cantidad: 1 }],
    ...overrides,
  };
}

const casosInvalidos: [string, Record<string, unknown>][] = [
  ['cero items', { items: [] }],
  [
    '51 items',
    { items: Array.from({ length: 51 }, (_, i) => ({ productoId: i + 1, cantidad: 1 })) },
  ],
  ['cantidad 0', { items: [{ productoId: 3, cantidad: 0 }] }],
  ['cantidad 100', { items: [{ productoId: 3, cantidad: 100 }] }],
  ['cantidad decimal', { items: [{ productoId: 3, cantidad: 1.5 }] }],
  [
    'producto repetido',
    {
      items: [
        { productoId: 3, cantidad: 1 },
        { productoId: 3, cantidad: 2 },
      ],
    },
  ],
  ['cooperativa inválida', { cooperativaId: 0 }],
  ['cooperativaId como string', { cooperativaId: '2' }],
  ['cooperativaId booleano', { cooperativaId: true }],
  ['cantidad como string', { items: [{ productoId: 3, cantidad: '2' }] }],
  ['cantidad booleana', { items: [{ productoId: 3, cantidad: true }] }],
  ['email inválido', { comprador: { nombre: 'Ana', email: 'ana' } }],
  ['nombre corto', { comprador: { nombre: 'A', email: 'ana@ejemplo.com' } }],
  ['teléfono inválido', { comprador: { ...comprador, telefono: 'abc' } }],
];

describe('validarPedido', () => {
  it('acepta el mínimo: un item de una unidad', () => {
    const resultado = validarPedido(cuerpo());

    expect(resultado.ok).toBe(true);
    if (resultado.ok) {
      expect(resultado.valor.items).toHaveLength(1);
    }
  });

  it('acepta los límites máximos: 50 items y cantidad 99', () => {
    const items = Array.from({ length: 50 }, (_, i) => ({
      productoId: i + 1,
      cantidad: 99,
    }));

    const resultado = validarPedido(cuerpo({ items }));

    expect(resultado.ok).toBe(true);
    if (resultado.ok) {
      expect(resultado.valor.items).toHaveLength(50);
      expect(resultado.valor.items[0].cantidad).toBe(99);
    }
  });

  it.each(casosInvalidos)('rechaza %s', (_caso, override) => {
    expect(validarPedido(cuerpo(override)).ok).toBe(false);
  });

  it('descarta total y precios enviados por el cliente', () => {
    const resultado = validarPedido(
      cuerpo({
        total: 1,
        items: [
          {
            productoId: 3,
            cantidad: 2,
            nombre: 'Producto hackeado',
            precioUnitario: 1,
            subtotal: 1,
          },
        ],
      }),
    );

    expect(resultado.ok).toBe(true);
    if (resultado.ok) {
      expect(resultado.valor).not.toHaveProperty('total');
      expect(resultado.valor.items[0]).toEqual({ productoId: 3, cantidad: 2 });
    }
  });

  it('normaliza el nombre y el email con trim', () => {
    const resultado = validarPedido(
      cuerpo({
        comprador: { nombre: '  Ana Quispe  ', email: ' ana@ejemplo.com ' },
      }),
    );

    expect(resultado.ok).toBe(true);
    if (resultado.ok) {
      expect(resultado.valor.comprador).toEqual({
        nombre: 'Ana Quispe',
        email: 'ana@ejemplo.com',
      });
    }
  });
});
