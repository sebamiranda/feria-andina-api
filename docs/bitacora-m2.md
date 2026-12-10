# Bitácora M2 · Diseño de la API de pedidos

## Herramienta usada

OpenCode con el modelo **DeepSeek V4.1 Flash Free**, sobre el repo
`feria-andina` (monorepo `api/` + `web/`). La cadena se corrió en una sola
sesión: cada prompt se apoyó en lo aprobado en el anterior, y el resultado
consolidado quedó en [`docs/api-pedidos.md`](api-pedidos.md).

Aclaración de método: la IA propuso, pero cada paso se revisó contra el código
real (`api/src/`, `api/docs/openapi.yaml`, `AGENTS.md`) antes de pasarlo al
siguiente prompt. Lo que sigue registra los ajustes que salieron de esa
revisión.

## Cadena de prompts

### Paso 1 · Modelo de datos

- **Prompt:** "Diseñá el modelo de datos de pedidos para Feria Andina:
  cooperativas, productos y pedidos, con sus relaciones. Un pedido agrupa varios
  productos y el precio puede cambiar con el tiempo. Devolvé entidades, campos,
  tipos y relaciones. No escribas código."
- **Qué revisé:** que cada entidad tenga las relaciones que ya existen en
  `api/src/datos/productos.ts` (`cooperativaId` en `Producto`) y que no aparezcan
  campos que la API actual no puede completar (por ejemplo, un `usuarioId` que
  todavía no existe).
- **Qué corregí y por qué:** la primera versión del item guardaba solo
  `productoId` y `cantidad`. Lo cambié a un **snapshot** con `nombre` y
  `precioUnitario`, porque sin eso un cambio de precio reescribe pedidos
  históricos. También fijé que un pedido pertenece a **una sola cooperativa**: si
  el carrito mezcla dos, se generan dos pedidos. Sin esa regla, el total y el
  estado no tienen un dueño claro.

### Paso 2 · Contrato de endpoints

- **Prompt:** "Con ese modelo, definí el contrato de los endpoints para crear un
  pedido, consultarlo y cambiar su estado. Para cada uno: método, ruta, body,
  respuesta exitosa, errores y códigos HTTP. No escribas código."
- **Qué revisé:** que las rutas respeten el estilo existente (`/productos`,
  `coop` como query param) y que los códigos no se pisen con los que ya usa la
  API (`400` de validación, `404` de recurso inexistente).
- **Qué corregí y por qué:** la primera versión dejaba `GET /pedidos/:id`
  público. Lo cerré con `x-token-admin` porque la respuesta incluye nombre y email
  del comprador; un id incremental público es un recolector de datos personales.
  Además agregué `GET /pedidos` con filtros, que no estaba en el pedido original:
  sin listado, la cooperativa no puede operar. Y separé el conflicto de estado en
  `409` en vez de meterlo en `400`.

### Paso 3 · Estructura en Express

- **Prompt:** "Proponé la estructura de carpetas en Express para implementar esos
  endpoints: rutas, controladores, servicios y validaciones. Indicá qué
  responsabilidad tiene cada capa y qué va en cada archivo. Respetá la estructura
  actual de `api/src/`."
- **Qué revisé:** que la propuesta no obligue a mover `rutas/productos.ts` ni
  `datos/productos.ts`, que ya funcionan y tienen tests.
- **Qué corregí y por qué:** la primera versión validaba dentro del controlador.
  Lo moví a `validaciones/` para que el controlador solo traduzca `req`/`res` y
  el servicio no conozca Express. Esa separación es la que permite testear la
  regla de negocio sin levantar el servidor. También dejé explícito que el total
  lo calcula el servidor y que un `total` en el body se ignora.

### Paso 4 · Validaciones y errores

- **Prompt:** "Definí las validaciones de cada endpoint y el código HTTP de cada
  error, incluyendo transiciones de estado inválidas y productos que no
  pertenecen a la cooperativa. Armá una tabla por endpoint."
- **Qué revisé:** que cada validación tenga un solo código posible y que no
  queden casos sin dueño (por ejemplo, producto repetido en el mismo pedido).
- **Qué corregí y por qué:** la primera versión devolvía `400` para todo. Separé
  por significado: `404` cuando el recurso referenciado no existe, `409` cuando
  existe pero el estado no permite la operación (producto inactivo, transición
  inválida) y `403` cuando el pedido es de otra cooperativa. Un cliente que
  recibe siempre `400` no puede distinguir si se equivocó de dato o si llegó
  tarde. Agregué también el rechazo de `productoId` repetido: sin eso, dos líneas
  del mismo producto se suman dos veces y nadie lo ve.

## Una decisión que tomó el equipo (y no la IA)

**Quién puede cambiar el estado de un pedido.** La IA había propuesto que
cualquier operador autenticado pudiera hacerlo. El equipo decidió que cambian el
estado **solo el admin y la cooperativa dueña del pedido**, y que el comprador no
tiene ese permiso en esta etapa.

Consecuencia en el contrato: `PATCH /pedidos/:id/estado` exige `x-token-admin`
**y** `x-cooperativa-id`, valida que el pedido pertenezca a esa cooperativa y
devuelve `403` si no. Queda anotada la limitación de que hoy hay un solo token de
operador; la identidad fuerte por cooperativa llega con el módulo de usuarios.

## Qué skill usaría más y por qué

`nuevo-endpoint`. La clase en vivo 2 consiste en convertir este contrato en
código, y esa skill es exactamente el puente: obliga a leer
`api/docs/openapi.yaml` antes de escribir, fija los códigos HTTP y exige tests
que prueben la regla. Es la que más se va a repetir mientras se implementan
`POST /pedidos`, `GET /pedidos/:id`, `GET /pedidos` y `PATCH /pedidos/:id/estado`.

`debug-error` la usaría cuando algo falle en esa implementación, sobre todo
porque fuerza el test de regresión antes del fix. `refactor-seguro` queda para
cuando el módulo ya funcione y haya que ordenar sin romper.
