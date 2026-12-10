# Bitácora M3 · Catálogo de Feria Andina

## Herramienta usada

OpenCode con el modelo **DeepSeek V4.1 Flash Free**. Usé dos skills de la
biblioteca del Módulo 2: `nuevo-endpoint` para el `GET /productos` y
`refactor-seguro` como criterio al reemplazar el repositorio en memoria por SQL.
La suite quedó en **24 tests de API** y **13 tests de front**, todos en verde.

Cada punto de abajo registra una propuesta concreta que apareció durante la
implementación y la decisión que tomé al revisarla antes del commit.

## Decisiones sobre el código de la IA

### 1. Sumar un driver SQL externo para el endpoint

- **Decisión:** 🟡 ajustar
- **Por qué:** la propuesta era usar `better-sqlite3`, que es una dependencia
  nativa: agrega un binario, necesita compilar en cada máquina y en CI, y
  `AGENTS.md` pide no sumar dependencias sin acuerdo. Node 26 ya trae
  `node:sqlite` integrado.
- **Qué cambié:** `api/src/db.ts` abre la base con `DatabaseSync` de
  `node:sqlite`. Cero dependencias nuevas, mismos tests y el mismo SQL. Por
  defecto la base vive en memoria; para persistir se define `DB_PATH`.

### 2. Traer los productos con `SELECT *`

- **Decisión:** 🔴 descartar
- **Por qué:** el requisito es traer solo las columnas que usa el front
  (`nombre`, `precio`, `stock`, más `id` para la key) y `SELECT *` acopla la
  respuesta al esquema. Si mañana se agrega una columna interna, se filtra sola
  a la API.
- **Qué cambié:** la consulta selecciona `id, nombre, precio, stock` y el
  repositorio devuelve un tipo `ProductoCatalogo` sin `cooperativaId`. Un test
  fija el contrato: `Object.keys(res.body[0])` tiene que ser exactamente esas
  cuatro.

### 3. Renombrar el query param `coop` a `cooperativaId`

- **Decisión:** 🟡 ajustar
- **Por qué:** el enunciado pide `cooperativaId`, pero el contrato anterior y
  sus tests usan `coop`. Cambiarlo de golpe rompe a cualquiera que ya consuma la
  API. Se acepta el nombre nuevo como principal y `coop` como alias.
- **Qué cambié:** la ruta lee `cooperativaId ?? coop`, y en
  `api/docs/openapi.yaml` `coop` queda marcado como `deprecated`. Hay un test
  que cubre el alias, así el día que se saque sabemos si algo se rompe.

### 4. Hacer el `fetch` dentro de `Catalogo`

- **Decisión:** 🔴 descartar
- **Por qué:** pedir datos en el componente mezcla efectos con presentación y
  obliga a montar React para testear la carga. El slice tiene que ser la única
  fuente de los tres estados.
- **Qué cambié:** `createAsyncThunk` en `catalogoSlice`, con `pending`,
  `fulfilled` y `rejected` mapeados a `cargando`, `exito` y `error`. `Catalogo`
  solo despacha y renderiza según el estado. La lógica de la slice se testea
  sin renderizar nada.

### 5. Estilos inline y `data-testid` en la tarjeta

- **Decisión:** 🟡 ajustar
- **Por qué:** los estilos inline esquivan los CSS Modules que pide el
  enunciado, y `data-testid` deja el test acoplado al DOM en vez de a lo que ve
  el usuario.
- **Qué cambié:** `TarjetaProducto.module.css` y consultas por rol y texto:
  `getByRole('heading', { name: 'Poncho de llama' })`, `getByText('Sin stock')`
  y `getByRole('article', { name: ... })` con `aria-labelledby`.

### 6. Usar `null` como estado de carga

- **Decisión:** 🟡 ajustar
- **Por qué:** con un booleano o `null` no se distingue "todavía no pedí nada" de
  "pedí y no hay productos". Eso hacía que el catálogo mostrara "No hay
  productos" durante el primer render, antes de la petición.
- **Qué cambié:** estado explícito
  `'inicial' | 'cargando' | 'exito' | 'error'`, y `inicial` se renderiza como
  carga. El test de la slice verifica la transición a `cargando` con
  `cargarCatalogo.pending`.

## Prueba de los tests

Qué rompí a propósito: en `TarjetaProducto.tsx` cambié el texto del caso sin
stock, de `Sin stock` a `Agotado`, dejando toda la lógica igual.

Qué falló:

```
FAIL  src/features/catalogo/TarjetaProducto.test.tsx > TarjetaProducto > muestra «Sin stock» cuando el stock es 0
TestingLibraryElementError: Unable to find an element with the text: Sin stock.
```

Falló **solo** ese test: los otros dos de la tarjeta y los de la slice siguieron
en verde. Eso confirma que el test cubre el caso borde y no pasa por casualidad.
Después restauré el texto y la suite volvió a 13 de 13.

Probé también el caso de SQL: el test
`no interpreta SQL inyectado en cooperativaId` manda `1 OR 1=1` y espera `400`.
Si alguien reemplaza la consulta parametrizada por interpolación, ese test deja
de proteger solo si además se relaja la validación; por eso la validación de
tipo y la consulta parametrizada están las dos.

## Lo que sumaría al AGENTS.md

Ya lo sumé, en la sección **Reglas del frontend** y en **Reglas de la API**:

- Los pedidos a la API van en un `createAsyncThunk`; el componente no llama a
  `fetch`.
- Cada slice maneja tres estados explícitos: cargando, éxito y error.
- Estilos con CSS Modules; nada de estilos inline para componentes.
- Tests por rol o texto, no por `data-testid` salvo que no haya otra forma.
- Keys estables: `key={producto.id}`, nunca el índice.
- SQL siempre parametrizado y sin `SELECT *`: solo las columnas que consume el
  cliente.

Lo que todavía no está y sumaría: una regla sobre **paginación**. Hoy el límite
de 20 vive en una constante del repositorio; si mañana cambia, la API y el front
tienen que enterarse juntos. Una regla del tipo "el tamaño de página se define en
un solo lugar y se documenta en OpenAPI" evitaría que se desincronicen.

## Migración del prototipo (opcional)

El front venía de un scaffold mínimo: `web/src/main.ts` montaba un `<div>` con
texto y no había React. Lo migré a `main.tsx` con `createRoot`, `Provider` y
`StrictMode`, y actualicé `index.html` para apuntar al nuevo entrypoint. En la
API, el repositorio en memoria (`api/src/datos/productos.ts`) pasó a SQLite
manteniendo la misma interfaz (`productosDeCooperativa`, `crearProducto`,
`borrarProducto`, `reiniciarDatos`), así los tests de rutas no cambiaron de
forma: solo se agregó `stock`. Esa es la parte que más sirvió del criterio de
`refactor-seguro`: cambiar la implementación sin cambiar el contrato.
