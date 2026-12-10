# Feria Andina

Marketplace de cooperativas de la Quebrada y la Puna. Monorepo con dos paquetes
independientes:

| Carpeta | Qué contiene | Stack |
|---|---|---|
| [`api/`](api/) | Backend HTTP, reglas de negocio y datos | Node + Express + TypeScript |
| [`web/`](web/) | Interfaz de usuario | Vite + TypeScript |

Cada carpeta tiene su propio `package.json`; no hay workspaces en la raíz.

## Requisitos

- Node 20.19 o más nuevo.
- git.

## Cómo correrlo

```bash
# API
cd api
npm ci
npm run dev       # servidor en modo watch
npm test
npm run lint
npm run build
npm run check     # lint + tests

# Web
cd web
npm ci
npm run dev       # servidor de Vite
npm test
npm run lint
npm run build
npm run check
```

La configuración de la API se lee de variables de entorno. Copiá
`api/.env.example` a `api/.env` y completá los valores locales. El archivo
`.env` nunca se commitea.

## Documentación

- Convenciones y reglas para personas y asistentes de IA: [`AGENTS.md`](AGENTS.md).
- Instrucciones para GitHub Copilot:
  [`.github/copilot-instructions.md`](.github/copilot-instructions.md).
- Contrato de la API: [`api/docs/openapi.yaml`](api/docs/openapi.yaml).
- Diseño de la API de pedidos: [`docs/api-pedidos.md`](docs/api-pedidos.md).
- Historial de cambios: [`CHANGELOG.md`](CHANGELOG.md).
- Comparativa de herramientas de IA (M1):
  [`docs/comparativa-m1.md`](docs/comparativa-m1.md).
- Bitácora de diseño de la API de pedidos (M2):
  [`docs/bitacora-m2.md`](docs/bitacora-m2.md).
- Bitácora del catálogo (M3): [`docs/bitacora-m3.md`](docs/bitacora-m3.md).
- Bitácora de calidad y seguridad (M4): [`docs/bitacora-m4.md`](docs/bitacora-m4.md).
- Biblioteca de prompts para asistentes: [`.agents/skills/`](.agents/skills/).

## Flujo de trabajo

Un cambio por rama, desde `main`, con Conventional Commits y un PR que describa
qué cambia, por qué, cómo probarlo y sus riesgos. El CI
(`.github/workflows/ci.yml`) corre `api` y `web` por separado; tiene que quedar
en verde para mergear.
