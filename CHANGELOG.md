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

### Changed

- El repositorio pasa a un monorepo con `api/` y `web/`. La API se movió de la
  raíz a `api/` y se agregó el paquete `web/` con Vite y TypeScript.
- El CI corre dos jobs independientes, `api` y `web`.
- `AGENTS.md` cubre ambos paquetes y se sumó `.github/copilot-instructions.md`.
- El `.gitignore` excluye `.env.*`, `coverage/`, `.vite/` y archivos de sistema.

### Security

- El acceso administrativo falla cerrado si falta `TOKEN_ADMIN`.
