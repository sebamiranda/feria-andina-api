# PR: Filtro por precio y alta de productos

**Rama:** `feat/filtro-precio` → `main`

## Qué hace
- Agrega el filtro `precioMax` a `GET /productos` (ejemplo: `/productos?coop=1&precioMax=20000`).
- Agrega `POST /productos` para que las cooperativas den de alta productos. La ruta
  exige el token de administración.
- Valida el cuerpo del alta: cooperativa existente, nombre no vacío y precio
  positivo. Datos inválidos devuelven `400`.
- Deja la configuración de la pasarela de pagos leyendo la clave de
  `process.env.PAGOS_CLAVE`.

## Cómo se probó
- Tests del filtro (que filtre de verdad, lista vacía y `precioMax` inválido).
- Tests del alta (sin token `401`, con token `201`, datos inválidos `400`, id que
  no se repite después de un borrado).
- Test de que `soloAdmin` falla cerrado si falta `TOKEN_ADMIN`.
- `npm run lint`, `npm test` y `npm run build` en verde.

## Notas
La primera versión de este PR venía del agente con tres problemas: una clave de
pagos hardcodeada, `soloAdmin` fail-open cuando faltaba `TOKEN_ADMIN` y un
`POST` sin control de acceso que además devolvía `error.message` y `stack`.
Se corrigieron antes de mergear.

La clave que quedó en el historial público de la rama tiene que rotarse igual:
sacarla del código no borra los commits viejos.
