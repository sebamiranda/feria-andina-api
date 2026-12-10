import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app.js';
import { reiniciarDatos } from '../src/datos/productos.js';

const comprador = {
  nombre: 'Ana Quispe',
  email: 'ana@ejemplo.com',
  telefono: '3884123456',
};

const pedidoValido = {
  cooperativaId: 2,
  comprador,
  items: [{ productoId: 3, cantidad: 2 }],
};

beforeEach(() => {
  reiniciarDatos();
  process.env.TOKEN_ADMIN = 'token-de-prueba';
});

describe('POST /pedidos', () => {
  it('crea el pedido con el total calculado en el servidor', async () => {
    const res = await request(app).post('/pedidos').send(pedidoValido);

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: 1,
      cooperativaId: 2,
      total: 19000,
      estado: 'pendiente',
      comprador,
    });
    expect(res.body.items).toEqual([
      {
        productoId: 3,
        nombre: 'Queso de cabra',
        precioUnitario: 9500,
        cantidad: 2,
        subtotal: 19000,
      },
    ]);
    expect(res.body.creadoEn).toBe(res.body.actualizadoEn);
  });

  it('ignora precios, nombres y total enviados por el cliente', async () => {
    const res = await request(app)
      .post('/pedidos')
      .send({
        ...pedidoValido,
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
      });

    expect(res.status).toBe(201);
    expect(res.body.total).toBe(19000);
    expect(res.body.items[0].nombre).toBe('Queso de cabra');
    expect(res.body.items[0].precioUnitario).toBe(9500);
    expect(res.body.items[0].subtotal).toBe(19000);
  });

  it('acepta exactamente el stock disponible', async () => {
    const res = await request(app)
      .post('/pedidos')
      .send({
        ...pedidoValido,
        cooperativaId: 1,
        items: [{ productoId: 1, cantidad: 3 }],
      });

    expect(res.status).toBe(201);
    expect(res.body.total).toBe(135000);
  });

  it('rechaza con 409 cuando el producto no tiene stock', async () => {
    const res = await request(app)
      .post('/pedidos')
      .send({
        ...pedidoValido,
        cooperativaId: 1,
        items: [{ productoId: 2, cantidad: 1 }],
      });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/stock/i);
  });

  it('rechaza con 409 cuando la cantidad supera el stock', async () => {
    const res = await request(app)
      .post('/pedidos')
      .send({
        ...pedidoValido,
        cooperativaId: 1,
        items: [{ productoId: 1, cantidad: 4 }],
      });

    expect(res.status).toBe(409);
  });

  it('rechaza con 400 una cantidad fuera de rango', async () => {
    const res = await request(app)
      .post('/pedidos')
      .send({
        ...pedidoValido,
        items: [{ productoId: 3, cantidad: 0 }],
      });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('rechaza con 400 un producto de otra cooperativa', async () => {
    const res = await request(app)
      .post('/pedidos')
      .send({
        ...pedidoValido,
        cooperativaId: 1,
        items: [{ productoId: 3, cantidad: 1 }],
      });

    expect(res.status).toBe(400);
  });

  it('devuelve 404 si la cooperativa no existe', async () => {
    const res = await request(app)
      .post('/pedidos')
      .send({ ...pedidoValido, cooperativaId: 99 });

    expect(res.status).toBe(404);
  });

  it('devuelve 404 si el producto no existe', async () => {
    const res = await request(app)
      .post('/pedidos')
      .send({ ...pedidoValido, items: [{ productoId: 999, cantidad: 1 }] });

    expect(res.status).toBe(404);
  });

  it('rechaza con 400 un producto repetido', async () => {
    const res = await request(app)
      .post('/pedidos')
      .send({
        ...pedidoValido,
        items: [
          { productoId: 3, cantidad: 1 },
          { productoId: 3, cantidad: 2 },
        ],
      });

    expect(res.status).toBe(400);
  });
});
