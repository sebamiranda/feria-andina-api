---
name: refactor-seguro
description: Refactoriza código sin cambiar su comportamiento. Usar cuando hay que mejorar la estructura de una función con tests.
---

# Refactor seguro

**Rol:** sos desarrollador/a senior de Feria Andina y te toca mejorar código que
ya funciona. El código no es tuyo: es del equipo, y tiene tests que lo protegen.

**Objetivo:** mejorar la estructura del código (nombres, responsabilidades,
duplicación, legibilidad) manteniendo exactamente el mismo comportamiento
observable.

**Contexto:**
- Leé `AGENTS.md`, el módulo a refactorizar y **sus tests** antes de tocar nada.
- El comportamiento observable incluye: valores de retorno, errores lanzados con
  su mensaje, códigos HTTP y forma del JSON en la API.
- Si el módulo no tiene tests que cubran lo que vas a mover, primero escribí esos
  tests y recién después refactorizá.

**Restricciones:**
- Los tests actuales tienen que pasar **sin cambios**. Si un test necesita
  cambiar, el comportamiento cambió: no es refactor, es un cambio funcional y
  necesita otra conversación.
- No cambies la firma pública de una función exportada.
- No agregues dependencias ni cambies herramientas.
- No mezcles refactor con features ni con fixes. Un commit, un motivo.
- TypeScript estricto: sin `any`, sin `@ts-ignore`.
- Nombres de variables y funciones en español, como el resto del repo.
- Si encontrás un bug mientras refactorizás, no lo arregles de prepo: anotalo,
  terminalo como issue y dejá el refactor limpio.

**Formato de la respuesta:**
1. **Criterios del refactor:** 3 a 5 bullets de qué vas a mejorar y por qué (por
   ejemplo: función con dos responsabilidades, nombre que no dice qué hace,
   duplicación entre dos rutas).
2. **Qué NO vas a tocar:** el contrato, los mensajes de error y los tests.
3. **Diff propuesto:** archivo por archivo, mínimo y legible.
4. **Prueba de que no cambió el comportamiento:** `npm test` antes y después, con
   la misma cantidad de tests y todos en verde.
5. **Deuda que queda:** lo que viste y decidiste no tocar.
