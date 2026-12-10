import express, { type NextFunction, type Request, type Response } from 'express';
import { rutasPedidos } from './rutas/pedidos.js';
import { rutasProductos } from './rutas/productos.js';

export const app = express();
app.disable('x-powered-by');
app.use(express.json());
app.use(rutasProductos);
app.use(rutasPedidos);

// body-parser lanza un SyntaxError con status 400 cuando el JSON no se puede
// parsear. Sin este caso, el handler genérico lo convertía en un 500.
function esJsonMalformado(error: unknown): boolean {
  return (
    error instanceof SyntaxError &&
    (error as { status?: unknown }).status === 400
  );
}

// Errores no previstos: mensaje genérico al cliente y detalle al log.
app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (esJsonMalformado(error)) {
    res.status(400).json({ error: 'JSON inválido' });
    return;
  }

  console.error(error);
  res.status(500).json({ error: 'Error interno' });
});
