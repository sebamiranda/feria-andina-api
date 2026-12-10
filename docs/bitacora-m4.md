# Bitácora M4 · Calidad antes del deploy

## Tests

- **Regla elegida:** el **stock** al crear un pedido (`POST /pedidos`) y, como
  regla asociada, el **total calculado en el servidor**. Es la regla donde un
  error se convierte en plata: si el stock no se valida, se vende lo que no hay;
  si el total viene del cliente, se puede pagar un peso por cualquier cosa.
- **Casos borde de la IA (✅ validados / ❌ descartados):**

| Caso borde | Veredicto | Por qué |
|---|---|---|
| `cantidad = 1` (mínimo) | ✅ | Límite inferior del contrato. |
| `cantidad = 99` (máximo) | ✅ | Límite superior del contrato. |
| `cantidad = 0` → `400` | ✅ | Entero positivo, el 0 no es válido. |
| `cantidad = 100` → `400` | ✅ | Un unidad por encima del máximo. |
| `cantidad = 1.5` → `400` | ✅ | El contrato pide entero. |
| `items` con 1 elemento | ✅ | Mínimo del array. |
| `items` con 50 elementos | ✅ | Máximo del array. |
| `items` vacío o con 51 → `400` | ✅ | Los dos bordes del array. |
| `productoId` repetido → `400` | ✅ | Sin esto, dos líneas del mismo producto se suman dos veces. |
| `cantidad = stock` → `201` | ✅ | Límite exacto: todavía hay stock. |
| `cantidad = stock + 1` → `409` | ✅ | Un unidad de más: no hay stock. |
| `stock = 0` → `409` | ✅ | Caso real de la Bufanda de alpaca. |
| Producto de otra cooperativa → `400` | ✅ | Integridad del pedido. |
| Producto o cooperativa inexistente → `404` | ✅ | Recurso referenciado. |
| Email inválido, nombre fuera de 2..80, teléfono inválido | ✅ | Validación del comprador. |
| `total`, `precioUnitario`, `subtotal` y `nombre` del cliente | ✅ | Deben ignorarse: los pone el servidor. |
| Tipos confundidos: `"2"`, `true`, `[2]` | ✅ | **Agregado por mí.** `Number()` los coaccionaba a números. |
| `stock` negativo | ❌ | La tabla tiene `CHECK (stock >= 0)` y el alta lo valida; no se puede llegar por la API. |
| `cantidad` negativa | ❌ | Es el mismo caso que `0`: la rechaza la misma regla de entero positivo. |
| `precio = 0` | ❌ | Es una regla de `POST /productos`, no de pedidos. |
| Carrito con dos cooperativas | ❌ | El contrato del M2 define que el front crea **dos pedidos**; la API lo rechaza como "producto de otra cooperativa" y ya está cubierto. |
| Stock después de dos pedidos | ❌ | Reservas fuera de alcance en esta etapa; el stock se valida pero no se descuenta (queda anotado como riesgo). |

- **Tests de integración:** `POST /pedidos` con Supertest y SQLite en memoria
  (`:memory:`), reiniciada en `beforeEach` con `reiniciarDatos()`. Cubren el
  caso válido (`201`), el inválido (`400`) y el sin stock (`409`), más 10 casos
  de pertenencia, existencia, repetidos y límites.
- **Qué mostró la cobertura:** `npm run coverage` en `api/`, con
  `@vitest/coverage-v8`:

| Métrica | Resultado |
|---|---|
| Statements | **93,30 %** (195/209) |
| Branches | **89,61 %** (138/154) |
| Funciones | **96,96 %** (32/33) |
| Líneas | **93,26 %** (194/208) |
| Tests | **81 en verde** |

Lo que **no** quedó probado y por qué:

- `src/app.ts:27-28`: el handler de `500` no tiene test. Habría que forzar un
  fallo inesperado; no agregué una ruta falsa solo para cubrirlo.
- `src/datos/pedidos.ts:117-118`: el `ROLLBACK` de la transacción. Requiere
  forzar un fallo de base después del `BEGIN`.
- `src/config.ts`: 0 %, porque `CONFIG_PAGOS` todavía no lo consume nadie. Es
  deuda de la etapa anterior, no del módulo de pedidos.
- `src/validaciones/*`: algunas ramas de "body no es objeto" e "items no es
  array"; el comportamiento está cubierto, pero no cada rama defensiva.
- `src/validaciones/comun.ts`: los helpers de coerción para query params no
  están cubiertos en todos sus bordes.

## Refactors

Diagnóstico de la IA sobre `api/src/rutas/productos.ts`, **sin cambios primero**:

1. La ruta mezcla HTTP, validación y acceso a datos en el mismo archivo.
2. Los helpers numéricos (`enteroPositivo`, `enteroNoNegativo`,
   `numeroPositivo`) están duplicados y no se pueden testear solos.
3. `datosProducto` hace dos cosas: valida la forma y consulta si la cooperativa
   existe.
4. `reiniciarDatos` y la semilla viven en el repositorio y corren como efecto de
   import.
5. El nombre no tenía longitud máxima y los límites estaban dispersos.

Apliqué dos, cada uno en su commit y con los tests existentes en verde sin
tocarlos:

| Smell | Archivo | Commit |
|---|---|---|
| Ruta con HTTP + validación + acceso a datos; helpers duplicados | `api/src/rutas/productos.ts` → `api/src/validaciones/productos.ts` y `api/src/validaciones/comun.ts` | `5f6edf2` |
| Semilla y reinicio mezclados con las consultas | `api/src/datos/productos.ts` → `api/src/datos/semilla.ts` | `b5a7e3a` |

El primer refactor movió la validación a `validarProductoNuevo` y dejó en la
ruta solo la consulta de existencia; además reutilizó los helpers de
`comun.ts`. El segundo sacó `COOPERATIVAS`, `PRODUCTOS_INICIALES` y
`reiniciarDatos` a `semilla.ts`, y `productos.ts` los reexporta para no romper a
los tests ni al arranque.

Deuda que dejé a propósito: `reiniciarDatos()` sigue corriendo al importar
`productos.ts`. Moverlo al arranque de `app.ts` cambiaría el timing de
inicialización y no era necesario para este módulo; queda anotado. El commit
`983c6ba` **no** es un refactor: es un fix de endurecimiento, porque cambia
comportamiento (rechaza tipos confundidos).

## Code review (PR: https://github.com/sebamiranda/feria-andina-api/pull/1)

La revisión la hizo un subagente con **contexto fresco**, sin ver mi
implementación, para no confirmar mis propios sesgos. Después evalué cada
comentario contra el diff real (`gh pr diff 1`) y contra el código de `main`.

| Comentario de la IA | Veredicto | Motivo |
|---|---|---|
| La clave de pagos sigue en el historial y hay que rotarla | 🟡 | El hallazgo es correcto: el commit `c565797` conserva la clave. Pero la severidad "crítico" no aplica: es una clave de ejemplo (`pagos.feria-andina.example`), no una credencial real. Se documenta; no hay nada que rotar. |
| `precioMax` se aplica después de paginar | 🟢 | Confirmado en el diff: `.filter` después de `productosDeCooperativa`. En `main` ya se resolvió: el filtro va en el `WHERE` antes del `LIMIT`. |
| `crearProducto` con `max(id)+1` falla al borrar el id más alto | 🟢 | Correcto. En `main` se reemplazó por el rowid de SQLite, que no reutiliza ids. |
| El PR mezcla la migración al monorepo con la feature | 🟢 | Correcto como observación de proceso. El PR se reconstruyó después sobre `main` con las rutas en `api/`. |
| `openapi.yaml` no documenta `precioMax` ni `POST /productos` en el PR | 🟢 | Correcto para el diff; se actualizó después en `651b9ea`. |
| `CONFIG_PAGOS` no lo consume nadie y `.env.example` no lista `PAGOS_*` | 🟢 | Correcto. Sigue pendiente agregar `PAGOS_URL` y `PAGOS_CLAVE` a `.env.example`; el entorno bloquea la escritura de archivos `.env*`. |
| `Number()` coacciona `true`, `[5]`, `"6000"`; el nombre no tiene máximo | 🟢 | Correcto. Se corrigió en `983c6ba` con validadores estrictos para los bodies y máximo de 120 para el nombre. |
| Faltan tests de token incorrecto, `DELETE` con `400/404` y `500` genérico | 🟢 | Correcto. Agregué los dos primeros en `983c6ba`; el `500` sigue sin test y quedó anotado en la cobertura. |
| La comparación del token no es timing-safe | 🟡 | Es válido, pero el riesgo real es bajo: un solo token de entorno. Igual apliqué `timingSafeEqual` en `983c6ba` porque era barato. |

- **Mi observación:** el test `no interpreta SQL inyectado en cooperativaId` no
  prueba la parametrización. El `400` lo produce la validación numérica
  (`Number('1 OR 1=1')` es `NaN`), no el `WHERE`. Si mañana alguien relaja la
  validación, el test no detecta una interpolación en el SQL. Lo renombré a
  `rechaza un cooperativaId no numérico antes de consultar` para que el nombre
  diga lo que realmente prueba, y quedó pendiente un test del repositorio con un
  valor que sí llegue a la consulta.

## Seguridad

- **npm audit:** `api/` y `web/` → **0 vulnerabilidades** en ambos.
- **Secretos:** `git ls-files` solo encuentra `api/.env.example`, con
  `TOKEN_ADMIN=colocar-un-token-local`. No hay `.env` versionados ni tokens de
  proveedores (`ghp_`, `AKIA`, `sk-`, `xox`) en el historial. La única clave en
  la historia es `clave-pagos-produccion-7f3a9c21e4b0` del commit `c565797`, un
  ejemplo para `pagos.feria-andina.example`; no hay credencial real. Pendiente:
  agregar `PAGOS_URL` y `PAGOS_CLAVE` a `.env.example` a mano.
- **Revisión OWASP Top 10:2025**, endpoint por endpoint:
  - **A01 Broken Access Control:** corregido. `POST /pedidos` aceptaba que el
    cliente mandara `total`, `precioUnitario`, `subtotal` y `nombre`; ahora la
    validación usa lista blanca y el servicio lee precio y nombre de la base.
    `soloAdmin` ya fallaba cerrado; el `PATCH /pedidos/:id/estado` del M2 exige
    pertenencia a la cooperativa.
  - **A02 Security Misconfiguration:** corregido. La app ya no expone
    `x-powered-by`.
  - **A03 Software Supply Chain Failures:** `npm audit` en 0 y `package-lock`
    versionado en ambos paquetes.
  - **A04 Cryptographic Failures:** no hay secretos en el código; todo se lee de
    `process.env`.
  - **A05 Injection:** SQL siempre parametrizado y validación numérica estricta.
  - **A06 Insecure Design:** límites de 1..50 items y 1..99 unidades, total del
    servidor y verificación de stock.
  - **A07 Authentication Failures:** un solo token de operador, comparado en
    tiempo constante. Limitación consciente: todavía no hay identidad por
    cooperativa.
  - **A08 Software and Data Integrity Failures:** lockfile y CI en verde.
  - **A09 Security Logging and Alerting Failures:** el `500` genérico queda en el
    log; falta alerting real, fuera de alcance de la materia.
  - **A10 Mishandling of Exceptional Conditions:** corregido. El JSON malformado
    respondía `500`; ahora responde `400` con `{ error: 'JSON inválido' }`.
- **Vulnerabilidad corregida:** mass assignment / control de acceso en
  `POST /pedidos` (**A01:2025**). El test que lo demuestra es
  `tests/pedidos.test.ts > POST /pedidos > ignora precios, nombres y total
  enviados por el cliente`:

```ts
const res = await request(app)
  .post('/pedidos')
  .send({
    ...pedidoValido,
    total: 1,
    items: [
      {
        productoId: 3,
        cantidad: 2,
        nombre: 'Producto hackeado',
        precioUnitario: 1,
        subtotal: 1,
      },
    ],
  });

expect(res.status).toBe(201);
expect(res.body.total).toBe(19000);
expect(res.body.items[0].nombre).toBe('Queso de cabra');
expect(res.body.items[0].precioUnitario).toBe(9500);
```

Antes del fix, la suite mostraba:

```text
FAIL tests/pedidos.test.ts > POST /pedidos > ignora precios, nombres y total enviados por el cliente
FAIL tests/seguridad.test.ts > endurecimiento de la API > no expone la tecnología del servidor
FAIL tests/seguridad.test.ts > endurecimiento de la API > responde 400 ante JSON malformado, no 500
FAIL tests/validaciones-pedidos.test.ts > validarPedido > descarta total y precios enviados por el cliente
Tests  4 failed | 56 passed (60)
```

Después del fix: **81 tests en verde**. Además de A01, quedaron corregidos A10
(JSON `500 → 400`) y A02 (`x-powered-by`), cada uno con su test que fallaba
antes.

- **Riesgo residual:** el stock se valida pero no se descuenta (reservas fuera
  de alcance); `CONFIG_PAGOS` sigue sin consumidor; `.env.example` necesita las
  dos variables de pagos; y el token de administración sigue siendo único.
