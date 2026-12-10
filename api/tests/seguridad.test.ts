import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app.js';
import { reiniciarDatos } from '../src/datos/productos.js';

beforeEach(() => {
  reiniciarDatos();
});

describe('endurecimiento de la API', () => {
  it('no expone la tecnología del servidor', async () => {
    const res = await request(app).get('/productos?cooperativaId=1');

    expect(res.status).toBe(200);
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('responde 400 ante JSON malformado, no 500', async () => {
    const res = await request(app)
      .post('/pedidos')
      .set('content-type', 'application/json')
      .send('{ "cooperativaId": 2');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'JSON inválido' });
  });

  it('rechaza un token incorrecto del mismo largo', async () => {
    process.env.TOKEN_ADMIN = 'token-de-prueba';

    const res = await request(app)
      .post('/productos')
      .set('x-token-admin', 'token-de-pruebx')
      .send({ cooperativaId: 2, nombre: 'Prueba', precio: 100 });

    expect(res.status).toBe(401);
  });

  it('rechaza un token incorrecto de otro largo', async () => {
    process.env.TOKEN_ADMIN = 'token-de-prueba';

    const res = await request(app)
      .post('/productos')
      .set('x-token-admin', 'otro')
      .send({ cooperativaId: 2, nombre: 'Prueba', precio: 100 });

    expect(res.status).toBe(401);
  });
});
