# Feria Andina

Marketplace de cooperativas de la Quebrada y la Puna. Monorepo con dos paquetes
independientes: una API REST (`api/`) y un frontend en React (`web/`). No hay
workspaces en la raíz: cada paquete se instala y se corre por separado.

## Paquetes

| Paquete | Qué es | Stack |
|---|---|---|
| [`api/`](api/) | API REST de productos y pedidos | Node.js, Express 4, TypeScript 5, Vitest + Supertest, `tsx` |
| [`web/`](web/) | Frontend del marketplace | React 19, Redux Toolkit, Vite 8, TypeScript 5, Vitest + Testing Library |

## Requisitos

- **Node.js 24** (LTS). El mínimo real es **22.13**: antes de esa versión,
  `node:sqlite` exige `--experimental-sqlite`. El CI usa Node 24.
- **git** para clonar el repositorio.

## Puesta en marcha

```bash
git clone https://github.com/sebamiranda/feria-andina-api.git
cd feria-andina-api
```

Los comandos de cada paquete se ejecutan **dentro de `api/` o de `web/`**, nunca
en la raíz. No hay workspaces: un `npm ci` en la raíz no instala nada.

### API

```bash
cd api
npm ci
cp .env.example .env        # en PowerShell: Copy-Item .env.example .env
npm run dev
```

`npm run dev` carga `api/.env` si existe (Node lo lee con
`--env-file-if-exists`) y levanta el servidor en `http://localhost:3000`.

Para comprobar que responde:

```bash
curl "http://localhost:3000/productos?cooperativaId=1"
```

### Frontend

```bash
cd web
npm ci
npm run dev
```

Vite imprime en la terminal la URL local. Para ver datos reales, tené la API
corriendo en paralelo.

## Variables de entorno de la API

`api/.env.example` es la plantilla: copiala a `api/.env` y completá los valores.
`api/.env` no se versiona.

| Variable | Para qué sirve | Valor de ejemplo |
|---|---|---|
| `PORT` | Puerto donde escucha la API. | `3000` |
| `TOKEN_ADMIN` | Token que exigen `POST` y `DELETE` sobre productos, en el header `x-token-admin`. | `colocar-un-token-local` |
| `DB_PATH` | Ruta del archivo SQLite. Si se omite, la base vive en memoria y los datos se pierden al reiniciar. | `./feria.db` |
| `PAGOS_URL` | URL de la pasarela de pagos. | `https://pagos.feria-andina.example/api` |
| `PAGOS_CLAVE` | Clave de la pasarela. No se versiona. | `colocar-una-clave-local` |

> `api/.env.example` todavía trae solo `PORT` y `TOKEN_ADMIN`. Agregá a mano las
> otras tres variables si necesitás persistencia o la pasarela de pagos. Queda
> anotado como pendiente en `docs/bitacora-m5.md`.

### Base de datos local

Por defecto la API usa una base SQLite en memoria (`:memory:`): cada reinicio
vuelve a la semilla. Para persistir, definí `DB_PATH=./feria.db` en `api/.env`.
Para volver al estado inicial de una base persistente:

```bash
npm run db:reset
```

El script exige `DB_PATH`; si no está definido, falla con un mensaje claro.

## Endpoints principales

| Método y ruta | Qué hace | Auth |
|---|---|---|
| `GET /productos?cooperativaId=1&pagina=1&precioMax=20000` | Lista hasta 20 productos de una cooperativa. | Pública |
| `POST /productos` | Crea un producto. | `x-token-admin` |
| `DELETE /productos/:id` | Borra un producto. | `x-token-admin` |
| `POST /pedidos` | Registra un pedido y calcula el total en el servidor. | Pública |

El contrato completo está en [`docs/openapi.yaml`](docs/openapi.yaml).

## Estructura del repositorio

```
.
├── api/
│   ├── src/            # app, rutas, middlewares, datos, validaciones, servicios, controladores
│   ├── tests/          # tests de la API con Vitest + Supertest
│   └── package.json
├── web/
│   ├── src/            # React + Redux Toolkit, features/catalogo, carrito
│   ├── vite.config.ts
│   └── package.json
├── docs/               # contrato OpenAPI, bitácoras y documentación
├── .agents/skills/     # biblioteca de prompts para asistentes
├── .opencode/commands/ # comandos personalizados de IA
├── .github/            # CI y plantillas
├── AGENTS.md
├── CHANGELOG.md
└── README.md
```

## Documentación

- [`AGENTS.md`](AGENTS.md) — convenciones y reglas para personas y asistentes de IA.
- [`docs/openapi.yaml`](docs/openapi.yaml) — contrato OpenAPI de la API.
- [`CHANGELOG.md`](CHANGELOG.md) — historial de cambios con Keep a Changelog.
- Bitácoras: [`M1`](docs/comparativa-m1.md), [`M2`](docs/bitacora-m2.md),
  [`M3`](docs/bitacora-m3.md), [`M4`](docs/bitacora-m4.md),
  [`M5`](docs/bitacora-m5.md).
- [`docs/api-pedidos.md`](docs/api-pedidos.md) — diseño de la API de pedidos.
- [`.agents/skills/`](.agents/skills/) — skills de `nuevo-endpoint`, `debug-error`,
  `refactor-seguro` y `describir-pr`.
- [`.opencode/commands/describir-pr.md`](.opencode/commands/describir-pr.md) —
  comando `/describir-pr` para redactar la descripción de un PR.

## Flujo de trabajo

1. Creá una rama por cambio, desde `main` (`feat/...`, `fix/...`, `docs/...`).
2. Commiteá con [Conventional Commits](https://www.conventionalcommits.org/):
   `feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `ci:`, `chore:`.
3. Abrí un PR hacia `main` con la plantilla del repo: qué cambia, por qué, cómo
   probarlo y riesgos.
4. El CI (`.github/workflows/ci.yml`) corre `api` y `web` por separado en cada PR
   a `main` y en cada push a `main`. Tiene que quedar en verde para mergear.

## Tests

En `api/`:

```bash
npm test          # suite con Vitest
npm run check     # lint (tsc --noEmit) + tests
npm run coverage  # tests con cobertura
npm run audit     # npm audit --audit-level=high
```

En `web/`:

```bash
npm test
npm run check     # lint + tests
```

La API además tiene `npm run lint` y `npm run build`; el frontend, `npm run lint`
y `npm run build`.
