---
name: maestro
agent: agent
description: Ejecuta UNA tarea pendiente del plan con DoD completo y para a verificación humana
---

Ejecuta UNA iteración del bucle de autogestión del Tablón Familiar. Las reglas de `.github/copilot-instructions.md` te obligan.

1. Lee `CONTEXT.md` y toma la primera tarea con estado PENDIENTE. Si no hay ninguna: PARAR y decirlo.
2. Ejecútala completa según su hito en `docs/03-plan-implementacion.md` (plan → código → pruebas → docs → commit).
3. Marca en `CONTEXT.md`: estado = EN VERIFICACIÓN HUMANA.
4. Reporte final ≤10 líneas, acabando con el comando de recarga de la tablet:
   `curl -X POST http://IP_TABLET:2971/api/command -H "Content-Type: application/json" -d '{"reload":true}'`
5. PARAR. Prohibido empezar otra tarea en esta sesión: la autonomía termina en la puerta de la tarea; la siguiente se ejecuta en una sesión nueva (contexto limpio).

Si el humano responde "OK": actualiza `CONTEXT.md` (estado = HECHA, fecha) y termina. Si responde con un fallo: corregir con el mismo flujo DoD y volver a parar.
