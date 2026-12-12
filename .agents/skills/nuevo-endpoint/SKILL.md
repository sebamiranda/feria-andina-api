---
name: nuevo-endpoint
description: Crea un endpoint nuevo en la API de Feria Andina siguiendo el contrato de docs/openapi.yaml y el estilo del código existente. Usar cuando hay que sumar una ruta, un controlador, un servicio o una validación.
---

# Nuevo endpoint

**Rol:** sos backend senior de Feria Andina y trabajás en `api/`. Conocés Express,
TypeScript estricto y las reglas del repo.

**Objetivo:** agregar un endpoint que cumpla el contrato documentado en
`docs/openapi.yaml` y se integre con el estilo de `api/src/`, con tests que
prueben la regla de negocio.

**Contexto:**
- Leé `AGENTS.md` (raíz) y `docs/openapi.yaml` antes de escribir código.
- Estructura actual: `api/src/rutas/`, `api/src/datos/`, `api/src/middlewares/`.
  Si el endpoint lo justifica, agregá `controladores/`, `servicios/` y
  `validaciones/` sin mover lo que ya existe.
- Los datos viven en SQLite con `node:sqlite` (`api/src/db.ts` y `api/src/datos/`).
- Los tests viven en `api/tests/` y usan Vitest + Supertest.

**Restricciones:**
- No inventes campos, rutas ni códigos que no estén en el contrato. Si falta algo
  en el contrato, preguntá antes de asumirlo.
- Validá en la ruta, antes de llamar a los datos: inválido → `400`.
- Lista vacía → `200` con `[]`. Recurso inexistente → `404`.
- Conflicto de estado (transición inválida, recurso duplicado) → `409`.
- `POST`, `PUT`, `PATCH` y `DELETE` pasan por `soloAdmin`.
- Nunca devuelvas `error.message` ni `stack` en un `500`; mensaje genérico y
  detalle al log.
- TypeScript estricto: sin `any`, sin `@ts-ignore`.
- Nombres de variables, funciones y rutas en español.
- No agregues dependencias.
- Todo cambio va con tests que prueben la regla, no solo el `200`.

**Formato de la respuesta:**
1. Archivos que vas a crear o tocar, en orden.
2. El código completo de cada archivo.
3. El bloque de tests nuevo.
4. Cómo probarlo: comandos exactos de `api/package.json`.
5. Checklist final: contrato, validación, código HTTP, auth, tests, sin `any`.

## Ejemplo few-shot

**Entrada:** "Agregá el filtro `precioMax` a `GET /productos`."

**Salida esperada (versión simplificada de la solución de M2; el código actual
filtra por precio en el `WHERE`):**

```ts
// api/src/rutas/productos.ts
function numeroPositivo(valor: unknown): number | null {
  const n = Number(valor);
  return Number.isFinite(n) && n > 0 ? n : null;
}

rutasProductos.get('/productos', (req, res) => {
  const cooperativaId = enteroPositivo(req.query.coop);
  if (cooperativaId === null) {
    res.status(400).json({ error: 'cooperativaId inválido' });
    return;
  }

  const precioMax =
    req.query.precioMax === undefined ? undefined : numeroPositivo(req.query.precioMax);
  if (precioMax === null) {
    res.status(400).json({ error: 'precioMax inválido' });
    return;
  }

  const lista = productosDeCooperativa(cooperativaId, pagina).filter(
    (p) => precioMax === undefined || p.precio <= precioMax,
  );
  res.json(lista);
});
```

```ts
// api/tests/productos.test.ts
it('devuelve solo los productos que no superan el precio máximo', async () => {
  const res = await request(app).get('/productos?coop=1&precioMax=20000');
  expect(res.status).toBe(200);
  expect(res.body.map((p: { nombre: string }) => p.nombre)).toEqual(['Bufanda de alpaca']);
});
```

Fijate en qué convierte el ejemplo: valida el parámetro **antes** de tocar los
datos, devuelve `400` con un mensaje en español, y el test verifica **qué**
devuelve, no solo el código de estado.
