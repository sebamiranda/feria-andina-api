import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app.js';
import { reiniciarDatos } from '../src/datos/productos.js';

beforeEach(() => {
  reiniciarDatos();
  process.env.TOKEN_ADMIN = 'token-de-prueba';
});

describe('GET /productos', () => {
  it('devuelve los productos de la cooperativa', async () => {
    const res = await request(app).get('/productos?cooperativaId=1');
    expect(res.status).toBe(200);
    expect(res.body.map((p: { nombre: string }) => p.nombre)).toEqual(['Poncho de llama', 'Bufanda de alpaca']);
  });

  it('devuelve solo las columnas que usa el front', async () => {
    const res = await request(app).get('/productos?cooperativaId=1');
    expect(res.status).toBe(200);
    expect(Object.keys(res.body[0]).sort()).toEqual(['id', 'nombre', 'precio', 'stock']);
  });

  it('acepta el alias coop del contrato anterior', async () => {
    const res = await request(app).get('/productos?coop=1');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });

  it('lista vacía: 200 con []', async () => {
    const res = await request(app).get('/productos?cooperativaId=4');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('cooperativa inválida: 400 con { error }', async () => {
    const res = await request(app).get('/productos?cooperativaId=abc');
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('sin cooperativaId: 400 con { error }', async () => {
    const res = await request(app).get('/productos');
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('pagina inválida: 400 con { error }', async () => {
    const cero = await request(app).get('/productos?cooperativaId=1&pagina=0');
    expect(cero.status).toBe(400);
    expect(cero.body).toHaveProperty('error');

    const texto = await request(app).get('/productos?cooperativaId=1&pagina=abc');
    expect(texto.status).toBe(400);
    expect(texto.body).toHaveProperty('error');
  });

  it('rechaza un cooperativaId no numérico antes de consultar', async () => {
    const res = await request(app).get('/productos?cooperativaId=1 OR 1=1');
    expect(res.status).toBe(400);
  });

  it('cooperativa inexistente: 404', async () => {
    const res = await request(app).get('/productos?cooperativaId=99');
    expect(res.status).toBe(404);
  });
});

describe('filtro por precio', () => {
  it('devuelve solo los productos que no superan el precio máximo', async () => {
    const res = await request(app).get('/productos?cooperativaId=1&precioMax=20000');
    expect(res.status).toBe(200);
    expect(res.body.map((p: { nombre: string }) => p.nombre)).toEqual(['Bufanda de alpaca']);
  });

  it('sin coincidencias: 200 con []', async () => {
    const res = await request(app).get('/productos?cooperativaId=1&precioMax=1000');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('precioMax inválido: 400', async () => {
    const texto = await request(app).get('/productos?cooperativaId=1&precioMax=abc');
    expect(texto.status).toBe(400);

    const negativo = await request(app).get('/productos?cooperativaId=1&precioMax=-10');
    expect(negativo.status).toBe(400);
  });
});

describe('POST /productos', () => {
  const productoValido = { cooperativaId: 2, nombre: 'Dulce de cayote', precio: 6000 };

  it('sin token: 401 y no crea', async () => {
    const res = await request(app).post('/productos').send(productoValido);
    expect(res.status).toBe(401);

    const lista = await request(app).get('/productos?cooperativaId=2');
    expect(lista.body).toHaveLength(1);
  });

  it('con token: 201 y aparece en la lista', async () => {
    const res = await request(app)
      .post('/productos')
      .set('x-token-admin', 'token-de-prueba')
      .send(productoValido);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject(productoValido);
    expect(res.body.stock).toBe(0);

    const lista = await request(app).get('/productos?cooperativaId=2');
    expect(lista.body.map((p: { nombre: string }) => p.nombre)).toContain('Dulce de cayote');
  });

  it('con token y stock: guarda el stock', async () => {
    const res = await request(app)
      .post('/productos')
      .set('x-token-admin', 'token-de-prueba')
      .send({ ...productoValido, stock: 7 });

    expect(res.status).toBe(201);
    expect(res.body.stock).toBe(7);
  });

  it('con token pero datos inválidos: 400', async () => {
    const sinNombre = await request(app)
      .post('/productos')
      .set('x-token-admin', 'token-de-prueba')
      .send({ cooperativaId: 2, precio: 6000 });
    expect(sinNombre.status).toBe(400);

    const precioNegativo = await request(app)
      .post('/productos')
      .set('x-token-admin', 'token-de-prueba')
      .send({ cooperativaId: 2, nombre: 'Prueba', precio: -1 });
    expect(precioNegativo.status).toBe(400);

    const stockNegativo = await request(app)
      .post('/productos')
      .set('x-token-admin', 'token-de-prueba')
      .send({ cooperativaId: 2, nombre: 'Prueba', precio: 100, stock: -1 });
    expect(stockNegativo.status).toBe(400);

    const cooperativaInexistente = await request(app)
      .post('/productos')
      .set('x-token-admin', 'token-de-prueba')
      .send({ cooperativaId: 99, nombre: 'Prueba', precio: 100 });
    expect(cooperativaInexistente.status).toBe(400);
  });

  it('no repite el id después de borrar un producto intermedio', async () => {
    await request(app).delete('/productos/1').set('x-token-admin', 'token-de-prueba');

    const res = await request(app)
      .post('/productos')
      .set('x-token-admin', 'token-de-prueba')
      .send(productoValido);

    expect(res.status).toBe(201);
    // SQLite no reutiliza el id más alto: el nuevo es 6, no 5.
    expect(res.body.id).toBe(6);
  });
});

describe('DELETE /productos/:id', () => {
  it('sin token: 401 y no borra', async () => {
    const res = await request(app).delete('/productos/1');
    expect(res.status).toBe(401);
    const lista = await request(app).get('/productos?cooperativaId=1');
    expect(lista.body).toHaveLength(2);
  });

  it('id inválido: 400', async () => {
    const res = await request(app)
      .delete('/productos/abc')
      .set('x-token-admin', 'token-de-prueba');
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('producto inexistente: 404', async () => {
    const res = await request(app)
      .delete('/productos/999')
      .set('x-token-admin', 'token-de-prueba');
    expect(res.status).toBe(404);
  });

  it('si falta TOKEN_ADMIN falla cerrado: 401', async () => {
    delete process.env.TOKEN_ADMIN;

    const res = await request(app).delete('/productos/1').set('x-token-admin', 'cualquiera');
    expect(res.status).toBe(401);
  });

  it('con token: 204 y el producto ya no está', async () => {
    const res = await request(app).delete('/productos/1').set('x-token-admin', 'token-de-prueba');
    expect(res.status).toBe(204);
    const lista = await request(app).get('/productos?cooperativaId=1');
    expect(lista.body).toHaveLength(1);
  });
});
