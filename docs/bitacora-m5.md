# Bitácora M5 · Feria Andina se verifica sola

## README

- **Qué falló al seguirlo en limpio:** cloné el repo en
  `C:\Users\Sebas\AppData\Local\Temp\opencode\m5-limpio` y seguí el borrador
  generado por IA. Falló en cuatro puntos:
  1. `cd feria-andina-api-clase4-base` no existe después de `git clone`: la
     carpeta que crea el clon es `feria-andina-api`.
  2. El `.env` se ignora. Hice `cp .env.example .env` y `npm run dev`; el
     `GET /productos?cooperativaId=1` respondió `200`, pero el
     `POST /productos` con `x-token-admin: colocar-un-token-local` respondió
     **401**. Ningún script cargaba `api/.env`: no hay dotenv y `tsx` no lo lee.
  3. El requisito “Node.js 22 LTS” es impreciso: `node:sqlite` recién está sin
     flag desde Node 22.13/23.4. Con Node 20 el arranque falla.
  4. Faltaban `DB_PATH`, `PAGOS_URL` y `PAGOS_CLAVE`; no se explicaba que la
     base por defecto es `:memory:` ni cómo persistir. También sobraba
     `npm install` donde conviene `npm ci`, y no se aclaraba la auth de
     `POST`/`DELETE`.
- **Qué corregí:** requisito Node 24 y mínimo 22.13, `npm ci`, carpeta correcta,
  ejemplo de `curl`, tabla con las cinco variables y una sección de base de
  datos. `npm run dev` (y `db:reset`) ahora usan
  `--env-file-if-exists=.env`, así que el `.env` del README sí se lee. Agregué
  la columna de auth a los endpoints y los scripts `coverage`/`audit`.
  Verifiqué el README corregido en `...\m5-verificado`: 81 tests de API, 13 de
  web, `build` de ambos, `npm audit` en 0, `db:reset` creó una base de 32 KB,
  `POST /productos` respondió `201`, `GET /productos` `200` y `POST /pedidos`
  `201` con total `19000`.
  - **Bloqueo del entorno:** la escritura de archivos `.env*` está denegada.
    `api/.env.example` sigue con `PORT` y `TOKEN_ADMIN`; el README advierte que
    `DB_PATH` y `PAGOS_*` se agregan a mano. Queda pendiente para cuando el
    entorno lo permita.

## OpenAPI

- **Diferencias que encontró la comparación:** un subagente con contexto limpio
  comparó `api/docs/openapi.yaml` contra `api/src/rutas/`, `app.ts`,
  validaciones, servicios y tests. Encontró:
  1. **Crítica:** el `delete` estaba colgado de `/productos` y declaraba `id`
     como `in: path`, pero la plantilla no tenía `{id}`. El spec era inválido.
     La ruta real es `DELETE /productos/:id`. Lo moví a `/productos/{id}`.
  2. **Media:** `additionalProperties: false` en `PedidoNuevo` y en los items
     contradecía la lista blanca que ignora `total`, `precioUnitario`,
     `subtotal` y `nombre`; los tests mandan esos campos y esperan `201`. Lo
     quité y documenté que se ignoran.
  3. **Media:** `cooperativaId` figuraba como obligatorio, pero el código acepta
     el alias `coop`. Ahora es opcional, con la precedencia documentada y el
     `400` si no llega ninguno.
  4. **Bajas:** el `trim()` de nombre/teléfono, la regex de email y la
     descripción “API de productos” sin pedidos. Documenté la normalización y
     actualicé la descripción.
  5. **Deuda de diseño, no diferencia:** `GET /pedidos/:id`, `GET /pedidos` y
     `PATCH /pedidos/:id/estado` están en `docs/api-pedidos.md` pero no existen
     en el código. No los agregué al contrato: inventar endpoints está prohibido
     por `AGENTS.md`.
  - Además agregué `security: []` en las operaciones públicas, `AdminToken` en
    las protegidas, un esquema `Error`, respuestas `500` genéricas,
    `operationId` y descripciones de tags. Moví el archivo de
    `api/docs/openapi.yaml` a `docs/openapi.yaml` y actualicé las referencias de
    `AGENTS.md`, `copilot-instructions.md`, la skill `nuevo-endpoint` y el
    README.
  - Validación: `npx @redocly/cli lint docs/openapi.yaml` → **válido**, con 2
    warnings aceptados (falta `license` y el server apunta a localhost).

## PR y versión

- **PR:** https://github.com/sebamiranda/feria-andina-api/pull/2
- **Versión nueva y por qué (SemVer):** **1.1.0** (MINOR). Agrega capacidades
  nuevas (`db:reset`, `/describir-pr`) y cambia documentación/CI sin romper el
  contrato de la API. `1.0.0` consolida lo de M1–M4, que ya era la versión de
  los `package.json`. Subí `api/package.json` y `info.version` del OpenAPI a
  1.1.0; `web` queda en 1.0.0 porque no cambió. Etiqueté `v1.0.0` en `7de4565`;
  `v1.1.0` se crea al mergear.
- Todos los commits del módulo usan Conventional Commits: `docs(readme):`,
  `fix(api):`, `docs(openapi):`, `ci:`, `docs:`, `docs(changelog):` y
  `docs(bitacora):`.

## Pipeline

- **Corrida en rojo:** https://github.com/sebamiranda/feria-andina-api/actions/runs/48908345220
  - **Qué test rompí:** en `api/src/servicios/pedidos.ts` cambié
    `const total = calcularTotal(items);` por `const total = 1;`. Fallaron tres
    tests de `api/tests/pedidos.test.ts`: `crea el pedido con el total calculado
    en el servidor`, `ignora precios, nombres y total enviados por el cliente` y
    `acepta exactamente el stock disponible`. El job `web` quedó verde y el job
    `api` en rojo. El PR #3 se cerró sin mergear y la rama se borró.
- **Corrida en verde:** https://github.com/sebamiranda/feria-andina-api/actions/runs/48908243702
- **Acciones verificadas:** `actions/checkout` **v7.0.1**
  (`3d3c42e5aac5ba805825da76410c181273ba90b1`) y `actions/setup-node`
  **v7.2.0** (`8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce`), fijadas por SHA.
  El workflow corre con `permissions: contents: read`, Node 24, `npm ci`, lint,
  tests y build en cada PR a `main`.
- **Pendiente operativo:** `main` no tiene branch protection. El rojo se ve en
  el PR, pero GitHub todavía no impide el merge. Para que el pipeline “frene”
  de verdad hay que exigir los checks `api` y `web` en la configuración de la
  rama; es un cambio de repositorio, no de archivo, y quedó a decisión humana.

## Automatizaciones

| Tarea | Script o IA | Por qué |
|---|---|---|
| Verificación previa al PR | `npm run check` en `api/` y `web/` | Un comando fijo corre lint + tests; no depende de que alguien se acuerde. |
| Reinicio de la base local | `npm run db:reset` en `api/` | Vuelve a la semilla una SQLite persistente sin borrar el archivo a mano. |
| Descripción del PR | IA `/describir-pr` (`.opencode/commands/describir-pr.md`) | Redacta las cuatro secciones desde el diff; la persona revisa antes de abrir el PR. |
| Integración continua | GitHub Actions (`.github/workflows/ci.yml`) | Corre `npm ci`, lint, tests y build en cada PR a `main`, con permisos mínimos. |

- **Lo que decidí no automatizar:** el deploy (no hay destino definido), la
  creación de tags/releases (requiere decidir el merge y la versión), la
  validación de OpenAPI dentro del CI (sumaría una dependencia que el equipo no
  acordó; la corrí a mano con Redocly), las actualizaciones de dependencias
  (Dependabot/Renovate es una política aparte) y la branch protection (es una
  setting del repo, no un archivo).
