import { Router } from 'express';
import {
  borrarProducto,
  crearProducto,
  existeCooperativa,
  productosDeCooperativa,
  type Producto,
} from '../datos/productos.js';
import { soloAdmin } from '../middlewares/soloAdmin.js';

export const rutasProductos = Router();

function enteroPositivo(valor: unknown): number | null {
  const n = Number(valor);
  return Number.isInteger(n) && n > 0 ? n : null;
}

function enteroNoNegativo(valor: unknown): number | null {
  const n = Number(valor);
  return Number.isInteger(n) && n >= 0 ? n : null;
}

function numeroPositivo(valor: unknown): number | null {
  const n = Number(valor);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function datosProducto(cuerpo: unknown): Omit<Producto, 'id'> | null {
  if (typeof cuerpo !== 'object' || cuerpo === null) {
    return null;
  }

  const { cooperativaId, nombre, precio, stock } = cuerpo as Record<string, unknown>;
  const cooperativa = enteroPositivo(cooperativaId);
  const precioValido = numeroPositivo(precio);
  const stockValido = stock === undefined ? 0 : enteroNoNegativo(stock);

  if (cooperativa === null || precioValido === null || stockValido === null) {
    return null;
  }
  if (typeof nombre !== 'string' || nombre.trim() === '') {
    return null;
  }
  if (!existeCooperativa(cooperativa)) {
    return null;
  }

  return {
    cooperativaId: cooperativa,
    nombre: nombre.trim(),
    precio: precioValido,
    stock: stockValido,
  };
}

// GET /productos?cooperativaId=3&pagina=1&precioMax=20000
// `coop` se mantiene como alias por compatibilidad con el contrato anterior.
rutasProductos.get('/productos', (req, res) => {
  const cooperativaId = enteroPositivo(req.query.cooperativaId ?? req.query.coop);
  if (cooperativaId === null) {
    res.status(400).json({ error: 'cooperativaId inválido' });
    return;
  }

  const pagina = req.query.pagina === undefined ? 1 : enteroPositivo(req.query.pagina);
  if (pagina === null) {
    res.status(400).json({ error: 'pagina inválida' });
    return;
  }

  const precioMax =
    req.query.precioMax === undefined ? undefined : numeroPositivo(req.query.precioMax);
  if (precioMax === null) {
    res.status(400).json({ error: 'precioMax inválido' });
    return;
  }

  if (!existeCooperativa(cooperativaId)) {
    res.status(404).json({ error: 'Cooperativa no encontrada' });
    return;
  }

  res.json(productosDeCooperativa(cooperativaId, pagina, precioMax));
});

// POST /productos: alta de un producto nuevo (solo administración)
rutasProductos.post('/productos', soloAdmin, (req, res) => {
  const datos = datosProducto(req.body);
  if (datos === null) {
    res.status(400).json({ error: 'Datos inválidos' });
    return;
  }

  res.status(201).json(crearProducto(datos));
});

// DELETE /productos/:id (solo administración)
rutasProductos.delete('/productos/:id', soloAdmin, (req, res) => {
  const id = enteroPositivo(req.params.id);
  if (id === null) {
    res.status(400).json({ error: 'id inválido' });
    return;
  }
  if (!borrarProducto(id)) {
    res.status(404).json({ error: 'Producto no encontrado' });
    return;
  }
  res.status(204).end();
});
