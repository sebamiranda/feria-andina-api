# Comparativa M1 · calcularTotal

## Herramientas usadas

- **Herramienta A:** OpenCode + modelo **DeepSeek V4.1 Flash Free**. Rama
  `feat/calcular-total-deepseek` (commit `09a9756`).
- **Herramienta B:** OpenCode + modelo **Big Pickle**. Rama
  `feat/calcular-total-big-pickle` (commit `7ec32c5`).

Las dos corridas usaron exactamente el mismo prompt, el mismo repositorio
(monorepo con `api/` y `web/`), el mismo `AGENTS.md` y la misma rama base
(`main`, commit `58611c0`). La corrida B se ejecutó en un contexto limpio, sin
ver el código ni las mediciones de A.

> **Desviación del enunciado, declarada:** el manual proponía Copilot, Cursor o
> Antigravity. En este equipo Cursor no está instalado y VS Code no tenía
> Copilot configurado, así que se compararon **dos modelos sobre el mismo
> harness** (OpenCode). No es una comparación de IDEs; es una comparación de
> modelos en el mismo entorno. La tabla de abajo se lee con esa aclaración.

## Comparación

| Criterio | Herramienta A (DeepSeek V4.1 Flash Free) | Herramienta B (Big Pickle) |
|---|---|---|
| Tiempo hasta una versión aceptable | 21 s (22:27:36 → 22:27:57, prompt a tests en verde) | 71 s hasta el commit (22:29:54 → 22:31:05); 81 s hasta la verificación. Incluye el arranque del subagente, que A no tuvo |
| Correcciones necesarias | 0: la primera versión pasó `lint`, `test` y `build` | 0 durante la corrida: la primera versión pasó `lint` y `test`. Una corrección detectada después, en revisión |
| Tests (¿pasan? ¿cubren casos borde?) | 3 de 3 pasan. Cubren carrito vacío, descuento **con redondeo real** (`199.99 × 2 × 0.85 = 339.983 → 339.98`) y cantidad negativa. No cubren `descuento` fuera de `[0,1]` ni empates de redondeo | 3 de 3 pasan. Cubren carrito vacío, descuento **sin redondeo** (el caso usa `180` exacto) y cantidad negativa. No cubren `descuento` fuera de `[0,1]` ni empates de redondeo |
| Fidelidad a `AGENTS.md` | Completa: TS estricto sin `any`, nombres en español, tests junto al módulo con `*.test.ts`, import con extensión `.js` como en `api/`, Conventional Commit | Alta: TS estricto sin `any`, nombres en español, tests junto al módulo, Conventional Commit. Usa comillas dobles y el import sin extensión; `AGENTS.md` no exige ninguna de las dos cosas, así que no viola una regla escrita |

Medido sobre el árbol de trabajo real: `npm run lint` y `npm test` corridos por
separado en cada rama después de la corrida. `api/` quedó sin cambios en ambas.

## Qué acepté, qué corregí y por qué

**A (DeepSeek):** acepté la implementación tal cual. Valida la cantidad negativa
dentro del `reduce`, redondea con `Math.round((total + Number.EPSILON) * 100) / 100`
y su test de descuento cae en un total con tres decimales, así que el test
**obliga** a que el redondeo funcione. Un solo archivo de lógica de 22 líneas.

**B (Big Pickle):** acepté la estructura. Separa la validación en un `for` previo
al cálculo y eso la vuelve más legible que la de A; el error se lanza antes de
tocar los precios. Pero en la revisión encontré un defecto real:

```ts
// Big Pickle: Math.round(total * 100) / 100
calcularTotal([{ precio: 1.15, cantidad: 1, descuento: 0.1 }])
// total real: 1.035 → devuelve 1.03; el valor esperado es 1.04
```

`1.035` se representa en binario un pelo por debajo de `1.035`, `Math.round`
redondea hacia abajo y se pierde un centavo. Lo corregí en un commit aparte
(`ea7423f`) sobre la misma rama, sin reescribir el commit original de la IA: ese
commit (`7ec32c5`) queda como evidencia de lo que devolvió el modelo. El arreglo
usa `Number.EPSILON`, la misma idea que ya traía A, y suma la validación de
`descuento` que faltaba en las dos.

El código final de `main` es la versión de B corregida: validación previa al
cálculo, `Number.EPSILON` y validación de `descuento` en `[0, 1]`. Las dos ramas
se mergearon y sus commits originales se conservan.

## Un caso borde que el prompt no contemplaba

El prompt dice que `descuento` va de `0` a `1`, pero **no pide validarlo**, y
ninguna de las dos herramientas lo validó:

```ts
calcularTotal([{ precio: 100, cantidad: 2, descuento: 1.5 }])
// devuelve -100 en ambas versiones
```

Un descuento mayor a `1` genera un total negativo y un descuento negativo
aumenta el precio. Las dos confían en que quien llama respeta el contrato. Para
un carrito real eso no alcanza: el descuento puede venir de una promo cargada a
mano.

El test que agregué al corregir, hoy en `main`:

```ts
it('rechaza un descuento fuera de [0, 1]', () => {
  expect(() =>
    calcularTotal([{ precio: 100, cantidad: 1, descuento: 1.5 }]),
  ).toThrow('Descuento inválido');
});
```

El segundo borde que apareció es el de los empates de redondeo (`x.xx5`), que es
justamente donde B fallaba y A acertaba. El prompt tampoco lo pedía. Hoy está
cubierto por un test (`1.15 × 1 × 0.9 → 1.04`) y la suite de `main` pasa 6 de 6.

## Para qué tarea usaría cada herramienta

- **A (DeepSeek):** para cambios chicos y acotados donde el criterio numérico
  importa. Fue más rápido y resolvió el redondeo con el caso difícil incluido en
  el test.
- **B (Big Pickle):** para el mismo tipo de tarea cuando priorizo legibilidad
  sobre detalle numérico: su separación de validación y cálculo se lee mejor. En
  código con dinero no lo usaría sin revisar el redondeo y pedirle el test del
  empate.

## Límites de esta comparativa

- Es **una sola tarea** por herramienta (`n = 1`). Sirve para describir estas dos
  corridas, no para concluir qué modelo es mejor en general.
- El tiempo de B incluye el arranque del subagente; el de A no. La diferencia de
  21 s contra 71 s no es solo latencia del modelo.
- Las dos corridas son del mismo harness. Un IDE distinto (Copilot, Cursor,
  Antigravity) suma variables que acá no se midieron: completado inline,
  autonomía del agente y cómo aplica `AGENTS.md` o `copilot-instructions.md`.
