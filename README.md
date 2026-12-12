# Feria Andina

Marketplace de cooperativas de la Quebrada y la Puna. Monorepo con dos paquetes independientes: una API REST (`api/`) y un frontend en React (`web/`). No hay workspaces en la raíz: cada paquete se instala y se corre por separado.

## Paquetes

| Paquete | Qué es | Stack |
| --- | --- | --- |
| `api/` | API REST de productos y pedidos | Node.js, Express 4, TypeScript 5, Vitest + Supertest, `tsx` |
| `web/` | Frontend del marketplace | React 19, Redux Toolkit + React Redux, Vite 8, TypeScript 5, Vitest + Testing Library (jsdom) |

## Requisitos

- **Node.js 22 LTS** (es la línea que declaran los tipos de la API, `@types/node ^22.10.2`) y el `npm` que viene con él.
- **git** para clonar el repositorio.

## Puesta en marcha

Cloná el repo y entrá a la carpeta:

```bash
git clone <URL-del-repo>
cd feria-andina-api-clase4-base
```

Los comandos de cada paquete se ejecutan **dentro de `api/` o de `web/`**, nunca en la raíz. Un `npm install` en la raíz no instala nada, porque no hay workspaces.

### API

```bash
cd api
npm install
cp .env.example .env
npm run dev
```

En PowerShell o cmd, el tercer paso es `copy .env.example .env`.

La API queda escuchando en el puerto definido en `PORT` (por defecto `3000`).

### Frontend

```bash
cd web
npm install
npm run dev
```

Vite imprime en la terminal la URL local para abrir el frontend. Para ver datos reales, tené la API corriendo en paralelo.

## Variables de entorno de la API

El archivo `api/.env.example` es la plantilla: copialo a `api/.env` y completá los valores. `api/.env` no se versiona, así que cada quien arma el suyo.

| Variable | Para qué sirve |
| --- | --- |
| `PORT` | Puerto donde escucha la API (`3000` en el ejemplo). |
| `TOKEN_ADMIN` | Token local para las operaciones de administración (`colocar-un-token-local` en el ejemplo). |

## Endpoints principales

- `GET /productos` — lista los productos del catálogo.
- `POST /productos` — crea un producto.
- `DELETE /productos/:id` — elimina el producto con ese `id`.
- `POST /pedidos` — registra un pedido.

El contrato completo está en `api/docs/openapi.yaml`.

## Estructura del repositorio

```
.
├── api/
│   ├── src/            # app, rutas, middlewares, datos, validaciones, servicios, controladores
│   ├── tests/          # tests de la API con Vitest + Supertest
│   ├── docs/openapi.yaml
│   └── package.json
├── web/
│   ├── src/            # React + Redux Toolkit, features/catalogo, carrito
│   ├── vite.config.ts
│   └── package.json
├── docs/               # documentación del repositorio y bitácoras
├── .github/            # CI y plantillas
├── AGENTS.md
├── CHANGELOG.md
└── README.md
```

## Documentación

- `AGENTS.md` — convenciones del repositorio para quien trabaja en él.
- `api/docs/openapi.yaml` — contrato OpenAPI de la API.
- `CHANGELOG.md` — historial de cambios.
- `docs/` — documentación del repositorio y bitácoras de las clases.

## Flujo de trabajo

1. Creá una rama por cambio, desde `main`, con un nombre que diga qué hace (por ejemplo `feat/carrito`, `fix/stock-producto`, `docs/readme`).
2. Commiteá con **Conventional Commits**: `feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`. Sin atribuciones ni co-autorías de herramientas.
3. Abrí un pull request hacia `main`. El CI configurado en `.github/` corre en los PRs a `main`; mirá esos workflows para saber exactamente qué pasos ejecuta.

## Tests

Todo desde `api/`:

```bash
npm test          # corre la suite con Vitest
npm run check     # lint (tsc --noEmit) + tests
npm run coverage  # tests con cobertura (@vitest/coverage-v8)
```

En `web/` tenés `npm test` y `npm run check`; ese paquete no tiene script de coverage.

La API además tiene `npm run lint`, `npm run build` y `npm run audit`; el frontend, `npm run lint` y `npm run build`.
