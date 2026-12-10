import { timingSafeEqual } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

// Compara sin cortar en el primer byte distinto. El largo sí se filtra, pero
// no el contenido; para un token de administración es una mejora barata.
function tokensIguales(token: string, esperado: string): boolean {
  const recibido = Buffer.from(token, 'utf8');
  const valido = Buffer.from(esperado, 'utf8');

  if (recibido.length !== valido.length) {
    return false;
  }

  return timingSafeEqual(recibido, valido);
}

// Las rutas que modifican datos exigen el token de administración (variable de entorno TOKEN_ADMIN).
export function soloAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = req.header('x-token-admin');
  const esperado = process.env.TOKEN_ADMIN;

  if (
    esperado === undefined ||
    esperado === '' ||
    token === undefined ||
    !tokensIguales(token, esperado)
  ) {
    res.status(401).json({ error: 'No autorizado' });
    return;
  }

  next();
}
