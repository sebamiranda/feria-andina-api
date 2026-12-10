import { describe, expect, it } from 'vitest';
import catalogoReducer, { cargarCatalogo, type Producto } from './catalogoSlice';

const producto: Producto = {
  id: 1,
  nombre: 'Poncho de llama',
  precio: 45000,
  stock: 3,
};

const pedido = { cooperativaId: 1 };

describe('catalogoSlice', () => {
  it('arranca en estado inicial y sin productos', () => {
    const estado = catalogoReducer(undefined, { type: '@@INIT' });
    expect(estado).toEqual({ productos: [], estado: 'inicial', error: null });
  });

  it('pasa a cargando cuando el thunk arranca', () => {
    const estado = catalogoReducer(undefined, cargarCatalogo.pending('req-1', pedido));
    expect(estado.estado).toBe('cargando');
    expect(estado.error).toBeNull();
  });

  it('guarda los productos cuando el thunk termina bien', () => {
    const estado = catalogoReducer(
      undefined,
      cargarCatalogo.fulfilled([producto], 'req-1', pedido),
    );
    expect(estado.estado).toBe('exito');
    expect(estado.productos).toEqual([producto]);
  });

  it('guarda el error cuando el thunk falla', () => {
    const estado = catalogoReducer(
      undefined,
      cargarCatalogo.rejected(new Error('falló'), 'req-1', pedido, 'No se pudo conectar con la API'),
    );
    expect(estado.estado).toBe('error');
    expect(estado.error).toBe('No se pudo conectar con la API');
    expect(estado.productos).toEqual([]);
  });
});
