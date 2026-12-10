# Instrucciones para GitHub Copilot · Feria Andina

La fuente de verdad del proyecto es [`AGENTS.md`](../AGENTS.md). Si algo acá
contradice ese archivo, gana `AGENTS.md`. Estas instrucciones lo resumen para el
asistente.

## Contexto

Monorepo de Feria Andina, un marketplace de cooperativas de la Quebrada y la
Puna. Dos paquetes independientes, cada uno con su `package.json`:

- `api/`: Node + Express + TypeScript.
- `web/`: Vite + TypeScript.

## Comandos

Se ejecutan dentro de cada carpeta, nunca en la raíz.

- API: `cd api && npm ci && npm test` (también `npm run lint`, `npm run build`).
- Web: `cd web && npm ci && npm test` (también `npm run lint`, `npm run build`).

## Cómo escribir código

- TypeScript estricto. No uses `any` ni `@ts-ignore`; si el tipo no cierra,
  corregí el tipo.
- Nombres de variables, funciones y rutas en español.
- Tests con Vitest: en `api/tests/` para el backend; junto al módulo con
  `*.test.ts` en `web/`.
- Todo cambio de comportamiento lleva tests que prueben la regla de negocio.
- Commits con Conventional Commits (`feat:`, `fix:`, `test:`, `docs:`, `chore:`).
- Un cambio = una rama desde `main` + un PR con la plantilla del repo.

## Reglas de la API

- Validá los parámetros en la ruta: inválidos, `400`.
- Lista vacía `200` con `[]`; recurso inexistente `404`.
- Error `500`: mensaje genérico al cliente, detalle al log. Nunca devuelvas
  `stack` ni `error.message`.
- `POST`, `PUT` y `DELETE` pasan por el middleware `soloAdmin`.

## Lo que NO debés hacer

- No commitees `.env`, `.env.*`, secretos ni `node_modules/`.
- No hardcodees credenciales: usá `process.env`.
- No agregues dependencias sin que el equipo lo acuerde.
- No borres ni debilites tests para que el CI pase.
- No cambies la firma pública de una función sin actualizar tests y consumidores.
- No inventes endpoints ni campos fuera de `api/docs/openapi.yaml`.
- No modifiques archivos fuera del alcance del pedido.
- No mergees directo a `main` ni reescribas su historia.
