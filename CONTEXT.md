# CONTEXT — Tablón Familiar (memoria entre sesiones)

> El agente lee este archivo al empezar cada tarea y lo actualiza al terminar. Si está desactualizado, el proyecto va a la deriva: mantenlo al día. Borrar filas de "Registro de sesiones" con más de un mes: el historial fino vive en CHANGELOG.md y en git.

**Actualizado:** 2026-12-16
**Fase:** T0 y T1 en verificación humana; Actions/Pages publicado.
**Repo objetivo:** `tablon-familiar` (GitHub, público, Pages): https://github.com/alexrequeni4dev-droid/tablon-familiar — URL publicada: https://alexrequeni4dev-droid.github.io/tablon-familiar/

## Tareas

| ID | Tarea | Hito | Estado |
|---|---|---|---|
| T0 | Página y plan de pruebas H0 (`test-h0.html`) | H0 | EN VERIFICACIÓN HUMANA |
| T1 | Esqueleto del repo + CI Pages (`deploy.yml`) | H1 (½) | EN VERIFICACIÓN HUMANA |
| T2 | Reloj + clima Open-Meteo | H1 | PENDIENTE |
| T3 | IndexedDB + pantallas + export/import | H2 | PENDIENTE |
| T6 | Asistente de configuración inicial (`docs/06-cuestionario-configuracion.md`) | H2+ | PENDIENTE |
| T4 | Vosk-WASM + intenciones + TTS WallPanel | H3 | PENDIENTE |
| T5 | Cadena LLM + Ajustes + acciones | H4 | PENDIENTE |

Estados válidos: PENDIENTE → EN CURSO → EN VERIFICACIÓN HUMANA → HECHA / DESCARTADA (con motivo).
Orden de ejecución = orden de la tabla: T6 va entre T3 y T4 porque necesita los almacenes y pantallas de T3.

## Decisiones vigentes

Las 10 de `docs/00-resumen-ejecutivo.md` §2 (PWA+WallPanel, Vosk-WASM, cadena LLM, IndexedDB, radio, v1 "Núcleo Echo", estilo del render, horizontal). Cambios solo con entrada en CHANGELOG.md.

## Siguiente paso

T1: GitHub Actions está verde y Pages sirve la raíz y `test-h0.html` por HTTPS; falta confirmar visualmente el marco en la tablet. T0 sigue EN VERIFICACIÓN HUMANA: micrófono y APIs aprobados; Vosk no transcribe; el puerto REST 2971 ya está abierto y `estado.ps1 -Voz` informó que envió la frase de prueba, pero falta confirmar que se oyó y repetir TTS desde el navegador. La página había mostrado `TypeError: Failed to fetch` con el puerto cerrado. La opción está en WallPanel, no en EMUI; el nombre de menú depende de la versión instalada. Kiosco y pantalla siguen sin resultado comunicado. No iniciar T2 hasta que T1 esté aceptado y H0 quede aprobado; mantener T0 sin marcar HECHA mientras haya fallos o pruebas pendientes. El workflow valida con `node tools/validar.js` (sintaxis JS y referencias locales; no es un linter HTML completo). El guardián pre-push busca valores con formato de credencial y no marca prefijos sueltos documentados.

## Registro de sesiones

| Fecha | Tarea | Resultado | Commit |
|---|---|---|---|
| 2026-12-16 | T0 | Micrófono/APIs aprobados; TTS/Vosk fallan; kiosco/pantalla pendientes | `5deab16` |
| 2026-12-16 | T1 | Pages y Actions publicados; verificación visual pendiente en tablet | `bcf4645` |
| 2026-12-16 | fix pre-push | Detector ajustado; falsos positivos eliminados | `a341729` |
