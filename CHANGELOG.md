# Changelog

Todos los cambios relevantes de Feria Andina se registran en este archivo.

## [Unreleased]

### Added

- Regla mayorista desde 10 unidades con test de límites.
- Documentación OpenAPI y workflow de CI con lint, tests y build.
- Plantilla de Pull Request para explicar cambios y riesgos.
- Filtro `precioMax` en `GET /productos` y `POST /productos` con control de
  acceso, validación del cuerpo y tests.
- Router del carrito en `web/`: `calcularTotal` con descuento, redondeo a 2
  decimales y validación de cantidad y descuento.
- `POST /pedidos` con validación del comprador y de los items, verificación de
  stock y precio, y total calculado en el servidor.
- Cobertura con `@vitest/coverage-v8` y script `npm run coverage` en `api/`.

### Changed

- El repositorio pasa a un monorepo con `api/` y `web/`. La API se movió de la
  raíz a `api/` y se agregó el paquete `web/` con Vite y TypeScript.
- El CI corre dos jobs independientes, `api` y `web`.
- `AGENTS.md` cubre ambos paquetes y se sumó `.github/copilot-instructions.md`.
- El `.gitignore` excluye `.env.*`, `coverage/`, `.vite/` y archivos de sistema.
- La API de productos migró de datos en memoria a SQLite (`node:sqlite`), con
  consultas parametrizadas y stock en el modelo.
- Las validaciones de la API exigen tipos numéricos reales en los bodies: ya no
  aceptan `"2"`, `true` ni `[2]` como números.

### Security

- El acceso administrativo falla cerrado si falta `TOKEN_ADMIN`.
- El token de administración se compara en tiempo constante.
- `POST /pedidos` ignora precios, nombres y total enviados por el cliente
  (mass assignment / control de acceso).
- El JSON malformado responde `400` en vez de `500`.
- La app no expone `x-powered-by`.
