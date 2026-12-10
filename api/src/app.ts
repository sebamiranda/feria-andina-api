import express, { type NextFunction, type Request, type Response } from 'express';
import { rutasProductos } from './rutas/productos.js';

export const app = express();
app.use(express.json());
app.use(rutasProductos);

// Errores no previstos: mensaje genérico al cliente y detalle al log.
app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(error);
  res.status(500).json({ error: 'Error interno' });
});
