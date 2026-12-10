# API de pedidos · contrato aprobado

Documento de diseño. Es el insumo de la clase en vivo 2: acá no hay código, solo
el contrato que se va a implementar en `api/`.

## 1. Modelo de datos

### Cooperativa

| Campo | Tipo | Regla |
|---|---|---|
| `id` | entero | autoincremental, > 0 |
| `nombre` | string | 2 a 80 caracteres |
| `activa` | boolean | por defecto `true` |

### Producto

| Campo | Tipo | Regla |
|---|---|---|
| `id` | entero | autoincremental, > 0 |
| `cooperativaId` | entero | debe existir |
| `nombre` | string | 2 a 120 caracteres |
| `precio` | number | > 0, en pesos, hasta 2 decimales |
| `activo` | boolean | por defecto `true`; un producto inactivo no se puede pedir |

### Pedido

| Campo | Tipo | Regla |
|---|---|---|
| `id` | entero | autoincremental, > 0 |
| `cooperativaId` | entero | cooperativa dueña de los productos |
| `comprador` | objeto | `{ nombre, email, telefono? }` |
| `items` | `PedidoItem[]` | al menos 1, máximo 50 |
| `total` | number | calculado por el servidor, 2 decimales |
| `estado` | string | enum, ver abajo |
| `creadoEn` | string ISO 8601 | lo pone el servidor |
| `actualizadoEn` | string ISO 8601 | lo pone el servidor en cada cambio |

### PedidoItem

| Campo | Tipo | Regla |
|---|---|---|
| `productoId` | entero | debe existir y pertenecer a la cooperativa del pedido |
| `nombre` | string | **copia** del nombre del producto al crear el pedido |
| `precioUnitario` | number | **copia** del precio al crear el pedido |
| `cantidad` | entero | 1 a 99 |
| `subtotal` | number | `precioUnitario × cantidad`, 2 decimales |

### Relaciones

```
Cooperativa 1 ── N Producto
Cooperativa 1 ── N Pedido
Pedido      1 ── N PedidoItem
Producto    1 ── N PedidoItem
```

- Un pedido pertenece a **una sola cooperativa**. Si un carrito mezcla productos
  de dos cooperativas, el frontend crea **dos pedidos**.
- `PedidoItem` guarda `nombre` y `precioUnitario` como foto del momento. Si el
  producto cambia de precio después, el pedido histórico no cambia.
- `total` nunca lo manda el cliente: lo calcula el servidor sumando subtotales y
  redondeando a 2 decimales.

### Estados y transiciones

| Estado | Puede pasar a |
|---|---|
| `pendiente` | `confirmado`, `cancelado` |
| `confirmado` | `en_preparacion`, `cancelado` |
| `en_preparacion` | `enviado`, `cancelado` |
| `enviado` | `entregado` |
| `entregado` | — (final) |
| `cancelado` | — (final) |

El estado inicial siempre es `pendiente`. Una transición que no está en la tabla
devuelve `409`.

## 2. Contrato de endpoints

Convenciones: JSON en request y response; errores con la forma
`{ "error": "mensaje en español" }`; fechas en ISO 8601.

### POST /pedidos

Crea un pedido. Ruta pública (checkout).

**Body**

```json
{
  "cooperativaId": 2,
  "comprador": {
    "nombre": "Ana Quispe",
    "email": "ana@ejemplo.com",
    "telefono": "3884123456"
  },
  "items": [
    { "productoId": 3, "cantidad": 2 },
    { "productoId": 7, "cantidad": 1 }
  ]
}
```

**201 Created**

```json
{
  "id": 1,
  "cooperativaId": 2,
  "comprador": { "nombre": "Ana Quispe", "email": "ana@ejemplo.com", "telefono": "3884123456" },
  "items": [
    { "productoId": 3, "nombre": "Queso de cabra", "precioUnitario": 9500, "cantidad": 2, "subtotal": 19000 }
  ],
  "total": 19000,
  "estado": "pendiente",
  "creadoEn": "2026-12-10T01:00:00.000Z",
  "actualizadoEn": "2026-12-10T01:00:00.000Z"
}
```

**Errores**

| Código | Cuándo |
|---|---|
| `400` | body mal formado, tipos incorrectos, `items` vacío o con más de 50, cantidad fuera de 1..99, email inválido, producto de otra cooperativa |
| `404` | `cooperativaId` o algún `productoId` inexistente |
| `409` | algún producto está inactivo |

### GET /pedidos/:id

Consulta un pedido con sus items.

**Auth:** `x-token-admin`. Devuelve el pedido completo, incluidos los datos del
comprador.

**200 OK:** mismo objeto que el `201` de creación.

**Errores**

| Código | Cuándo |
|---|---|
| `401` | falta o no coincide el token |
| `400` | `id` no es entero positivo |
| `404` | el pedido no existe |

> Nota de alcance: el comprador todavía no tiene login, por eso la consulta queda
> del lado administrativo. Cuando exista el módulo de usuarios, se agrega la
> variante "el comprador ve sus propios pedidos".

### GET /pedidos

Lista pedidos con filtros. Uso administrativo y de la cooperativa.

**Auth:** `x-token-admin`.

**Query:** `cooperativaId` (entero, opcional), `estado` (enum, opcional),
`pagina` (entero ≥ 1, por defecto 1). Paginación de 20.

**200 OK:** `Pedido[]` (sin `items` detallados, con `total` y `estado`).

**Errores:** `401` sin token; `400` filtro inválido; `404` cooperativa
inexistente si se filtró por una que no existe.

### PATCH /pedidos/:id/estado

Cambia el estado de un pedido.

**Auth:** `x-token-admin` **y** `x-cooperativa-id`. El pedido tiene que pertenecer
a esa cooperativa.

**Body**

```json
{ "estado": "confirmado" }
```

**200 OK:** el pedido actualizado, con `actualizadoEn` nuevo.

**Errores**

| Código | Cuándo |
|---|---|
| `400` | `estado` no es un valor del enum |
| `401` | falta el token |
| `403` | el pedido no pertenece a la cooperativa del header |
| `404` | el pedido no existe |
| `409` | la transición no está permitida (por ejemplo `pendiente → enviado`) |

### Códigos de error, resumen

| Código | Significado en esta API |
|---|---|
| `400` | la forma del pedido está mal (validación de entrada) |
| `401` | falta autenticación |
| `403` | autenticado, pero no es dueño del recurso |
| `404` | el recurso referenciado no existe |
| `409` | el recurso existe, pero el estado no permite la operación |
| `500` | error no previsto: mensaje genérico, detalle al log |

## 3. Estructura en Express

Se mantiene lo que ya existe y se agregan tres capas nuevas. `rutas/` ya existe;
`servicios/`, `controladores/` y `validaciones/` se crean con este módulo.

```
api/src/
├── app.ts                     # monta rutas y el handler de errores
├── servidor.ts
├── rutas/
│   ├── productos.ts           # existente
│   └── pedidos.ts             # NUEVO: define método + ruta + middlewares
├── controladores/
│   └── pedidos.ts             # NUEVO: traduce req/res, no tiene reglas de negocio
├── servicios/
│   └── pedidos.ts             # NUEVO: totales, transiciones, pertenencia
├── validaciones/
│   └── pedidos.ts             # NUEVO: parsea y valida el body y los query params
├── datos/
│   ├── productos.ts           # existente
│   └── pedidos.ts             # NUEVO: repositorio en memoria
└── middlewares/
    └── soloAdmin.ts           # existente
```

### Responsabilidad de cada capa

| Capa | Qué hace | Qué NO hace |
|---|---|---|
| `rutas/` | declara `GET`, `POST`, `PATCH`; aplica `soloAdmin` y validaciones como middleware | no calcula ni decide reglas |
| `controladores/` | lee `req`, llama al servicio, elige el código HTTP y arma la respuesta | no valida forma ni calcula totales |
| `servicios/` | reglas de negocio: armar items con foto de precio, calcular total, validar transición, chequear pertenencia | no conoce `req` ni `res` |
| `validaciones/` | convierte `unknown` en un tipo seguro; si no puede, devuelve el error de `400` | no accede a datos ni a la base |
| `datos/` | guarda y recupera; en esta etapa, memoria | no valida ni calcula |

Regla de oro: el controlador **no** sabe calcular un total y el servicio **no**
sabe qué es un `Request`. Eso es lo que hace testeable cada capa.

### Middleware de cooperativa

`soloAdmin` ya existe y valida `x-token-admin` contra `TOKEN_ADMIN`.
Para `PATCH /pedidos/:id/estado` se agrega `soloCooperativa`, que exige además
el header `x-cooperativa-id` y lo deja disponible para el servicio.

> Limitación consciente: por ahora hay un solo token de operador. La
> granularidad real (un token por cooperativa) llega con el módulo de usuarios.
> Hasta entonces, `soloCooperativa` verifica pertenencia, no identidad fuerte.

## 4. Validaciones y errores

### POST /pedidos

| Campo | Validación | Código |
|---|---|---|
| `cooperativaId` | entero > 0 | `400` |
| `cooperativaId` | existe | `404` |
| `comprador.nombre` | string, 2..80, sin espacios al borde | `400` |
| `comprador.email` | string con formato `x@y.z` | `400` |
| `comprador.telefono` | string de 6..20 dígitos, opcional | `400` |
| `items` | array de 1..50 | `400` |
| `items[].productoId` | entero > 0 | `400` |
| `items[].productoId` | existe | `404` |
| `items[].productoId` | pertenece a `cooperativaId` | `400` |
| `items[].productoId` | está activo | `409` |
| `items[].cantidad` | entero 1..99 | `400` |
| `items` | sin `productoId` repetido | `400` |

### GET /pedidos/:id

| Validación | Código |
|---|---|
| token válido | `401` |
| `id` entero > 0 | `400` |
| pedido existe | `404` |

### GET /pedidos

| Validación | Código |
|---|---|
| token válido | `401` |
| `cooperativaId` entero > 0, si viene | `400` |
| cooperativa existe, si se filtró | `404` |
| `estado` en el enum, si viene | `400` |
| `pagina` entero ≥ 1, si viene | `400` |

### PATCH /pedidos/:id/estado

| Validación | Código |
|---|---|
| token válido | `401` |
| `x-cooperativa-id` presente y entero > 0 | `400` |
| el pedido pertenece a esa cooperativa | `403` |
| pedido existe | `404` |
| `estado` en el enum | `400` |
| transición permitida por la tabla | `409` |

### Regla de redondeo

El total se calcula con la misma regla que `web/src/carrito/calcularTotal.ts`:
suma de `precioUnitario × cantidad`, redondeada a 2 decimales con
`Number.EPSILON`. El servidor es la única fuente de verdad del total; si el body
trae `total`, se ignora.

## 5. Fuera de alcance de esta etapa

- Stock y reservas.
- Pagos.
- Login de compradores y de cooperativas.
- Persistencia real (hoy los datos son en memoria).
- Notificaciones por email.

Estos puntos se resuelven en módulos posteriores; el contrato de arriba no los
asume.
