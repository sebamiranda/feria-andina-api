import type { Request, Response } from 'express';
import { crearPedido } from '../servicios/pedidos.js';
import { validarPedido } from '../validaciones/pedidos.js';

export function postPedido(req: Request, res: Response): void {
  const validado = validarPedido(req.body);

  if (!validado.ok) {
    res.status(400).json({ error: validado.error });
    return;
  }

  const resultado = crearPedido(validado.valor);

  if (!resultado.ok) {
    res.status(resultado.error.codigo).json({ error: resultado.error.error });
    return;
  }

  res.status(201).json(resultado.pedido);
}
