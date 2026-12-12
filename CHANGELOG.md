# Changelog

Todos los cambios relevantes de Feria Andina se registran en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y
el versionado sigue [Semantic Versioning](https://semver.org/lang/es/).

## [Unreleased]

## [1.1.0] - 2026-12-11

### Added

- Script `db:reset` en `api/` para reiniciar la base SQLite persistente indicada
  por `DB_PATH`.
- Comando de IA `/describir-pr` (`.opencode/commands/describir-pr.md`) para
  redactar la descripción de un PR desde el diff contra `main`.
- Verificación del README en una clonación limpia, con los fallos y las
  correcciones documentados en `docs/bitacora-m5.md`.

### Changed

- El contrato OpenAPI se movió de `api/docs/openapi.yaml` a `docs/openapi.yaml`.
- El README declara Node 22.13+ (el mínimo real por `node:sqlite`), usa
  `npm ci`, documenta las cinco variables de entorno y la auth de productos.
- `npm run dev` carga `api/.env` con `--env-file-if-exists`.
- El CI fija `actions/checkout` y `actions/setup-node` por SHA, y suma
  concurrencia y timeout.

### Fixed

- `DELETE /productos/{id}` está declarado en su propio path; el contrato vuelve
  a ser válido.
- El OpenAPI ya no declara `additionalProperties: false` donde el servidor
  ignora los campos extra (`total`, `precioUnitario`, `subtotal`, `nombre`).
- Las operaciones públicas declaran `security: []` y las protegidas usan el
  esquema `AdminToken`.

### Security

- El CI corre con `permissions: contents: read`.
- Las acciones quedan fijadas por commit para que un tag no se mueva.

## [1.0.0] - 2026-12-10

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

[Unreleased]: https://github.com/sebamiranda/feria-andina-api/compare/v1.1.0...HEAD
[1.1.0]: https://github.com/sebamiranda/feria-andina-api/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/sebamiranda/feria-andina-api/releases/tag/v1.0.0
