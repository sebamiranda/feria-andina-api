import { Router } from 'express';
import { postPedido } from '../controladores/pedidos.js';

export const rutasPedidos = Router();

// Checkout público: el comprador todavía no tiene login.
rutasPedidos.post('/pedidos', postPedido);
