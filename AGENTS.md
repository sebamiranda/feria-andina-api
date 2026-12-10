# AGENTS.md · Feria Andina

Este archivo es la fuente de verdad para cualquier persona o asistente de IA que
trabaje en el repositorio. Si algo en otra guía contradice este archivo, vale
este.

## Qué es el proyecto

Feria Andina es un marketplace de cooperativas de la Quebrada y la Puna.
El repositorio es un monorepo con dos paquetes independientes:

| Carpeta | Qué contiene | Stack |
|---|---|---|
| `api/` | Backend HTTP, reglas de negocio y datos | Node + Express + TypeScript |
| `web/` | Interfaz de usuario | Vite + TypeScript |

Cada carpeta tiene su propio `package.json`. No hay workspaces en la raíz: los
comandos se ejecutan dentro de `api/` o de `web/`.

## Estructura

```
.
├── api/
│   ├── src/            # app, rutas, middlewares, datos
│   ├── tests/          # tests de la API
│   ├── docs/openapi.yaml
│   └── package.json
├── web/
│   ├── src/            # código del frontend
│   │   └── carrito/    # lógica del carrito
│   ├── vite.config.ts
│   └── package.json
├── docs/               # documentación del repositorio
└── .github/            # CI y plantillas
```

## Comandos

Ninguno de estos comandos se corre desde la raíz.

```bash
# API
cd api
npm ci            # instala dependencias
npm run dev       # servidor en modo watch
npm test          # tests con Vitest
npm run lint      # chequeo de tipos
npm run build     # compila TypeScript
npm run check     # lint + tests

# Web
cd web
npm ci
npm run dev       # servidor de Vite
npm test          # tests con Vitest
npm run lint      # chequeo de tipos
npm run build     # build de producción
npm run check     # lint + tests
```

## Convenciones

- TypeScript estricto en ambos paquetes. **No usar `any`.**
- Nombres de variables, funciones y rutas en español.
- Ruta de cada cambio: rama propia desde `main`, commits con
  [Conventional Commits](https://www.conventionalcommits.org/) y PR con la
  plantilla del repo (`feat:`, `fix:`, `test:`, `docs:`, `chore:`).
- Todo cambio de comportamiento va con tests.
- Tests con Vitest:
  - `api/`: los tests viven en `api/tests/` y prueban la regla de negocio, no
    solo que la respuesta sea `200`.
  - `web/`: los tests viven junto al módulo, con extensión `*.test.ts`
    (por ejemplo `web/src/carrito/calcularTotal.test.ts`).
- Mantener `README.md`, `CHANGELOG.md` y `docs/openapi.yaml` alineados con el
  código real.
- El CI (`.github/workflows/ci.yml`) debe quedar en verde antes de mergear.

## Reglas del frontend

- React + Redux Toolkit. El estado global vive en slices; los componentes
  consumen con `useAppSelector` y `useAppDispatch` de `web/src/hooks.ts`, no
  importan los hooks de `react-redux` directo.
- Los pedidos a la API van en un `createAsyncThunk`. El componente no llama a
  `fetch`.
- Cada slice maneja tres estados explícitos: cargando, éxito y error.
- Estilos con CSS Modules (`*.module.css`). Nada de estilos inline ni de CSS
  global para un componente.
- Componentes accesibles: título por rol (`heading`), contenedor con nombre
  (`article` + `aria-labelledby`). Los tests buscan por rol o por texto, no por
  `data-testid` salvo que no haya otra forma.
- Keys estables en las listas: `key={producto.id}`, nunca el índice.
- Sin `any` en props, estado ni payloads.

## Reglas de la API

- Validar los parámetros en la ruta, antes de llamar a los datos: si son
  inválidos, `400`.
- Lista vacía = `200` con `[]`. Recurso inexistente = `404`.
- Errores `500`: mensaje genérico al cliente; el detalle va al log. Nunca
  devolver `stack` ni `error.message`.
- Las rutas que modifican datos (`POST`, `PUT`, `DELETE`) exigen el middleware
  `soloAdmin`.
- Las consultas a la base, siempre parametrizadas: nunca se interpola entrada en
  el SQL.
- Nada de `SELECT *`: se traen solo las columnas que consume el cliente.
- Los bodies JSON se validan con tipos estrictos: un número no se acepta como
  string, booleano ni array.
- El servidor no confía en totales, precios ni nombres enviados por el cliente:
  los calcula o los lee de la base.
- JSON malformado responde `400`, no `500`.
- Antes de mergear, correr `npm run coverage` en `api/` y revisar las ramas que
  quedaron sin cubrir.

## Lo que la IA NO debe hacer

- **No** commitear `.env`, `.env.*`, tokens, claves ni `node_modules/`.
- **No** escribir secretos en el código: se leen de `process.env`.
- **No** agregar dependencias nuevas sin acordarlo con el equipo.
- **No** usar `any`, `@ts-ignore` ni `@ts-expect-error` para callar errores de
  tipos. Si el tipo no cierra, se arregla el tipo.
- **No** borrar, saltear ni debilitar tests para que el CI pase.
- **No** cambiar la firma pública de una función sin actualizar sus tests y sus
  consumidores.
- **No** inventar endpoints, campos ni respuestas que no estén en
  `api/docs/openapi.yaml`.
- **No** tocar archivos fuera del alcance del pedido.
- **No** mergear directo a `main`: siempre rama + PR.
- **No** reescribir la historia de `main` (`git push --force` sobre `main`).
