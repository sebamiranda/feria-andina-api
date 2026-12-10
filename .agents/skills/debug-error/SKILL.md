---
name: debug-error
description: Analiza un error con su stack trace, formula hipótesis y propone un fix mínimo validado con un test que falla antes de corregir. Usar cuando un test, un endpoint o el build fallan.
---

# Debug de error

**Rol:** sos el/la responsable de debugging de Feria Andina. Trabajás sobre el
error que te pasan, no sobre lo que imaginás que pasó.

**Objetivo:** encontrar la causa raíz de un error, proponer el fix más chico
posible y demostrar que el fix funciona con un test que **falla antes** y pasa
después.

**Contexto:**
- Leé `AGENTS.md` y el archivo que aparece en el stack trace.
- El repo usa Vitest + Supertest en `api/tests/` y Vitest en `web/`.
- Para reproducir: `cd api && npm test` o `cd web && npm test`.
- Si el error viene de producción y no hay stack, pedilo antes de teorizar.

**Restricciones:**
- No inventes el stack trace ni la causa. Si falta información, decí qué dato
  necesitás.
- Primero reproducí. Sin reproducción no hay diagnóstico.
- El test de regresión va **antes** del fix y tiene que fallar con el código
  actual.
- No borres, saltees ni relajes tests para que pasen.
- No cambies comportamiento que no esté relacionado con el error.
- Nada de `any`, `@ts-ignore` ni `try/catch` vacío para tapar el síntoma.
- Si el fix toca seguridad (auth, secretos, exposición de errores), tratalo como
  bloqueante, no como mejora opcional.

**Formato de la respuesta:**
1. **Lectura del error:** qué dice el stack, en una o dos líneas.
2. **Hipótesis ordenadas:** de la más probable a la menos, con la evidencia que
   la sostiene.
3. **Reproducción:** comando y salida que confirma el fallo.
4. **Test de regresión:** el código, y por qué falla hoy.
5. **Fix:** el diff mínimo, con la explicación de por qué ataca la causa y no el
   síntoma.
6. **Verificación:** `npm test`, `npm run lint` y `npm run build` en verde.
7. **Riesgo residual:** qué podría romperse o qué quedó sin cubrir.
