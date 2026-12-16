---
name: tarea
agent: agent
description: Plantilla parametrizable para cualquier tarea futura (backlog v2, fixes)
---

Tarea {ID}: {DESCRIPCION}. Criterios y contexto: {DOC/SECCIÓN}.

1. Plan (≤6 líneas): archivos exactos que voy a tocar.
2. Ejecutar bajo `.github/copilot-instructions.md`; cualquier desviación = parar y preguntar.
3. Prueba mínima definida y ejecutada; test rojo = tarea no terminada.
4. `CHANGELOG.md` + `CONTEXT.md` + commit `tipo({ID}): resumen`.
5. Reporte final ≤10 líneas, acabando con el comando de recarga de la tablet:
   `curl -X POST http://IP_TABLET:2971/api/command -H "Content-Type: application/json" -d '{"reload":true}'`

Prohibido empezar otra tarea en esta sesión.
