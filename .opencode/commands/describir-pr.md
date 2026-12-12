---
description: Redacta la descripción de un PR desde el diff contra main
---
Leé `AGENTS.md`, `.github/pull_request_template.md` y el diff de la rama actual
contra `main`. Si recibís contexto adicional, usalo; si falta el porqué, preguntá
en vez de inventarlo.

Reglas:
- Usá solo comandos que existan en `api/package.json` o `web/package.json`.
- No inventes endpoints, métricas, links ni riesgos que no surjan del diff.
- Respondé en Markdown con estas secciones y en este orden:
  `## Qué cambia`, `## Por qué`, `## Cómo probarlo`, `## Riesgos`.
- En "Cómo probarlo", poné comandos ejecutables y el resultado esperado.
- En "Riesgos", incluí compatibilidad del contrato, migraciones y lo que queda
  sin cubrir.

Contexto adicional: $ARGUMENTS

Diff:

!`git diff main...HEAD`
