import { describe, expect, it } from 'vitest';
import { validarProductoNuevo } from '../src/validaciones/productos.js';

const base = {
  cooperativaId: 2,
  nombre: '  Dulce de cayote  ',
  precio: 6000,
};

describe('validarProductoNuevo', () => {
  it('normaliza el nombre y usa stock 0 por defecto', () => {
    expect(validarProductoNuevo(base)).toEqual({
      cooperativaId: 2,
      nombre: 'Dulce de cayote',
      precio: 6000,
      stock: 0,
    });
  });

  it('acepta stock 0 y stock positivo', () => {
    expect(validarProductoNuevo({ ...base, stock: 0 })).toMatchObject({ stock: 0 });
    expect(validarProductoNuevo({ ...base, stock: 7 })).toMatchObject({ stock: 7 });
  });

  it.each([
    ['sin nombre', { ...base, nombre: undefined }],
    ['nombre vacío', { ...base, nombre: '   ' }],
    ['nombre demasiado largo', { ...base, nombre: 'a'.repeat(121) }],
    ['precio 0', { ...base, precio: 0 }],
    ['precio negativo', { ...base, precio: -1 }],
    ['stock negativo', { ...base, stock: -1 }],
    ['stock decimal', { ...base, stock: 1.5 }],
    ['cooperativa inválida', { ...base, cooperativaId: 0 }],
    ['cooperativa como booleano', { ...base, cooperativaId: true }],
    ['precio como string', { ...base, precio: '6000' }],
    ['stock como string', { ...base, stock: '7' }],
  ])('rechaza %s', (_caso, cuerpo) => {
    expect(validarProductoNuevo(cuerpo)).toBeNull();
  });
});
