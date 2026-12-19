# CONTEXT — Tablón Familiar (memoria entre sesiones)

> El agente lee este archivo al empezar cada tarea y lo actualiza al terminar. Si está desactualizado, el proyecto va a la deriva: mantenlo al día. Borrar filas de "Registro de sesiones" con más de un mes: el historial fino vive en CHANGELOG.md y en git.

**Actualizado:** 2026-12-19
**Fase:** T0/T1 en verificación humana; T2/T3 HECHAS; T3.5 DESCARTADA; T8/T9 en verificación humana.
**Repo objetivo:** `tablon-familiar` (GitHub, público, Pages): https://github.com/alexrequeni4dev-droid/tablon-familiar — URL publicada: https://alexrequeni4dev-droid.github.io/tablon-familiar/

## Tareas

| ID | Tarea | Hito | Estado |
|---|---|---|---|
| T0 | Página y plan de pruebas H0 (`test-h0.html`) | H0 | EN VERIFICACIÓN HUMANA |
| T1 | Esqueleto del repo + CI Pages (`deploy.yml`) | H1 (½) | EN VERIFICACIÓN HUMANA |
| T2 | Reloj + clima Open-Meteo | H1 | HECHA |
| T3 | IndexedDB + pantallas + export/import | H2 | HECHA |
| T3.5 | Refresco visual del render original | H2+ | DESCARTADA (sustituida por T8/v2.5) |
| T8 | Integración operativa del diseño IA v2.5 | H2+ | EN VERIFICACIÓN HUMANA |
| T9 | Temporizador persistente de cocina | H2+ | EN VERIFICACIÓN HUMANA |
| T6 | Asistente de configuración inicial (`docs/06-cuestionario-configuracion.md`) | H2+ | PENDIENTE |
| T4 | Vosk-WASM + intenciones + TTS WallPanel | H3 | PENDIENTE |
| T5 | Cadena LLM + Ajustes + acciones | H4 | PENDIENTE |

Estados válidos: PENDIENTE → EN CURSO → EN VERIFICACIÓN HUMANA → HECHA / DESCARTADA (con motivo).
Orden de ejecución: T8 sustituye T3.5 y va antes de T9, T6 y T4; T8/T9 esperan revisión humana de la interfaz y el uso en tablet. T6 necesita los almacenes y pantallas de T3.

## Decisiones vigentes

Las 10 de `docs/00-resumen-ejecutivo.md` §2 (PWA+WallPanel, Vosk-WASM, cadena LLM, IndexedDB, radio, v1 "Núcleo Echo", estilo del render, horizontal). Cambios solo con entrada en CHANGELOG.md.

## Siguiente paso

T8 está implementada: el diseño IA v2.5 sustituye el rediseño T3.5 y conecta agenda, compra, metas, familia, backup y clima con IndexedDB y las funciones reales. T9 añade temporizador persistente de cocina con presets, pausa/reanudación, aviso visual/acústico y presentación grande. Validación y pruebas de navegador pasan; falta confirmar legibilidad y uso táctil, así como el sonido, en la tablet. Pages publicó ambos cambios en el run 23, concluido correctamente; la URL devuelve HTTP 200. Después de esa revisión humana se retomará T6 y luego T4. La localidad real no se guarda en el repo público y se configurará de forma privada en T6. T0/T1 siguen en verificación humana; en H0, WallPanel devuelve `NotAllowed` para micrófono/Vosk; Firefox reconoce voz con Vosk, pero no se anotó la latencia. El TTS se oye en ambos. radio-browser informó `NetworkError` y la comprobación independiente encontró HTTP 503.

T3 implementa IndexedDB, agenda por miembro, eventos próximos, compra, metas y copias JSON. El usuario confirma que T3 está verificado y funciona en tablet, incluidas las comprobaciones que quedaban pendientes. Se mantiene «0 EVENTOS» en «Hoy» cuando no hay eventos en la fecha actual. T3.5 había reorganizado la interfaz con navegación lateral, anillos, banner, tarjetas de familia y chips de compra; el usuario eligió después aplicar el diseño IA v2.5, por lo que T3.5 queda DESCARTADA como tarea independiente y su verificación queda sustituida por T8.

T8 usa los mismos almacenes y flujos reales; no migra ni lee los datos de `localStorage` del prototipo. Las metas antiguas conservan `semana`, `hecha` y `puntos` y se proyectan como objetivo 1 con progreso derivado; las nuevas permiten progreso numérico y actualizan puntos transaccionalmente. En navegador se verificaron agenda puntual/recurrente y cumpleaños, compra, metas/puntos, familia, backup/importación, búsqueda de clima y persistencia tras recarga. T9 se probó en navegador con inicio, controles, pausa/reanudación y restauración tras recarga; timer quedó limpio al terminar. `node tools/validar.js` y `git diff --check` pasan; `node --test` no encuentra pruebas definidas. La vista no desbordó a 1280×800 ni 1920×1200 y no hubo errores de consola. T8/T9 quedan pendientes de verificación humana en tablet.

Para las pruebas H0.1–H0.2 del kiosco se usará la v0.12.0 oficial instalada desde GitHub Releases; APKPure queda como espejo de esa misma versión si la descarga oficial no es viable. Mantener el APK de respaldo fuera del repo público. T3 está cerrada; T3.5 debe aprobarse en la tablet antes de continuar con T6/T4.

## Estado H0

El fix de `sampleRate` está publicado. En el re-test el modelo 0.3 carga y el usuario confirma que Firefox ya reconoce voz; la latencia no se registró, por lo que H0-5 queda parcial hasta compararla con el objetivo preliminar. WallPanel no llega a esa etapa porque devuelve `NotAllowed: Permission denied`. `test-h0.html` ahora muestra errores asincrónicos del worker Vosk si vuelve a fallar.

En H0-3, Firefox sí accede al micrófono mientras WallPanel devuelve `NotAllowed` en el test simple y al iniciar Vosk; revisar permiso Android de la aplicación y permiso del origen dentro de WallPanel (ruta exacta de menú no verificada). El TTS se oye desde ambas aplicaciones.

En H0-6, radio-browser devuelve actualmente HTTP 503 `no available server` desde el PC y la respuesta no incluye CORS; esto explica el `NetworkError` genérico del navegador. La prueba fijaba `de1`; los docs oficiales indican que los servidores disponibles pueden cambiar. Open-Meteo no se reportó fallando en el re-test.

## Estado de Pages

El run 16 (commit `3c2c38c`) pasó validación y subió `github-pages`, pero `deploy-pages@v5.0.1` devolvió cero artefactos al consultar metadatos. Los runs 17, 18 y 19 terminaron correctamente sin cambios en el workflow. Pages responde HTTP 200 y sirve el fix de `sampleRate` y el diagnóstico de errores del worker.

## Registro de sesiones

| Fecha | Tarea | Resultado | Commit |
|---|---|---|---|
| 2026-12-16 | T0 | Micrófono/APIs aprobados; TTS/Vosk fallan; kiosco/pantalla pendientes | `5deab16` |
| 2026-12-16 | T1 | Pages y Actions publicados; verificación visual pendiente en tablet | `bcf4645` |
| 2026-12-16 | fix pre-push | Detector ajustado; falsos positivos eliminados | `a341729` |
| 2026-12-17 | T2 | Reloj y clima publicados; usuario confirma lectura y datos. Ubicación real diferida a T6 privado | `33566b1` |
| 2026-12-17 | T3 | Verificado y funcionando en tablet, confirmado por el usuario | — |
| 2026-12-17 | T3.5 | Interfaz alineada con el render; validación y flujos locales correctos; legibilidad/fidelidad en tablet pendientes | — |
| 2026-12-17 | fix T0 | Fix de sampleRate publicado; Firefox reconoce voz sin latencia registrada; WallPanel sigue con NotAllowed; errores del worker visibles en la página | `3c2c38c`, `94b1579` |
| 2026-12-17 | T1 Pages | Run 16 falló al consultar metadatos; runs 17, 18 y 19 desplegaron correctamente | `94b1579` |
| 2026-12-17 | docs WP | Fuente oficial y plan B de WallPanel documentados; T3.5 añadida al tasklist | — |
| 2026-12-19 | T8 | Integración operativa IA v2.5; IndexedDB y pruebas de navegador correctas; falta validación humana en tablet | `0e20e9c` |
| 2026-12-19 | T9 | Temporizador persistente y pruebas de navegador correctas; falta probar sonido/uso en tablet | `e1abd64` |
