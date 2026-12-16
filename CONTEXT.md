# CONTEXT — Tablón Familiar (memoria entre sesiones)

> El agente lee este archivo al empezar cada tarea y lo actualiza al terminar. Si está desactualizado, el proyecto va a la deriva: mantenlo al día. Borrar filas de "Registro de sesiones" con más de un mes: el historial fino vive en CHANGELOG.md y en git.

**Actualizado:** 2026-12-16
**Fase:** pre-H0 (docs 00–06 y kit de prompts listos; código no iniciado).
**Repo objetivo:** `tablon-familiar` (GitHub, público, Pages): https://github.com/alexrequeni4dev-droid/tablon-familiar — URL publicada: https://alexrequeni4dev-droid.github.io/tablon-familiar/

## Tareas

| ID | Tarea | Hito | Estado |
|---|---|---|---|
| T0 | Página y plan de pruebas H0 (`test-h0.html`) | H0 | EN VERIFICACIÓN HUMANA |
| T1 | Esqueleto del repo + CI Pages (`deploy.yml`) | H1 (½) | PENDIENTE |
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

Completar H0 en la tablet (1–2 h, manual) usando `test-h0.html` y `docs/plan-de-pruebas-H0.md`; registrar fecha, resultado y notas. T0 está EN VERIFICACIÓN HUMANA. La prueba Vosk incluida usa modelo 0.3 como comprobación provisional, no el objetivo 0.42. Cuando H0 esté aprobado, marcar T0 como HECHA antes de lanzar `/maestro`; si T0 sigue PENDIENTE, `/maestro` la volverá a seleccionar. Después, `/maestro` ejecuta T1 (una tarea por sesión).

## Registro de sesiones

| Fecha | Tarea | Resultado | Commit |
|---|---|---|---|
| — | — | — | — |
