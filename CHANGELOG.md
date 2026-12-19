# CHANGELOG — Tablón Familiar

Una entrada por tarea, enlazada al commit conventional correspondiente (`feat`, `fix`, `docs`, `test`, `chore`). El agente lo mantiene; el humano lo revisa.

## [v0 — pre-H0] · 2026-12-16

### docs
- Documentación de diseño y plan (00–06), render de referencia y kit de prompts VS Code/Copilot (05).

### chore
- `vscode-kit/`: constitución (`copilot-instructions.md`), prompts de tarea (T0–T6 + maestro + plantilla), `CONTEXT.md` inicial y este changelog.

### docs
- Revisión del flujo de tareas: aclarado que T0 debe marcarse HECHA tras aprobar H0 antes de usar `/maestro`, que selecciona la primera tarea PENDIENTE.
- T0: añadidas la página de pruebas H0 y la matriz para registrar resultados; T0 queda pendiente de verificación manual en la tablet.
- T1: actualizado README con el estado real de H0 y la estructura inicial del repo.

### feat
- T1: añadido el marco HTML, la configuración de ejemplo, la paleta CSS, los módulos vacíos previstos y el workflow de validación/despliegue en Pages.

### fix
- Corregido el detector pre-push para que no marque ejemplos de `Bearer` ni prefijos documentados como credenciales.

### docs
- Registrada la configuración de Pages con fuente GitHub Actions; el nuevo despliegue de T1 está pendiente de verificación.
- Despliegue T1 verificado: Actions terminó en verde y Pages sirve el marco y la página H0 por HTTPS; queda la comprobación humana en la tablet.
- Registrados resultados H0 comunicados por el usuario: micrófono y APIs aprobados; TTS y Vosk fallidos; kiosco y pantalla pendientes.
- Diagnóstico TTS: la tablet responde al ping desde el PC, pero su puerto REST 2971 está cerrado; la voz directa aún no se ha probado.
- Ruta de WallPanel contrastada con su código fuente: el ajuste se llama «HTTP Settings» → «REST API»; versión instalada no verificada.
- Tras activar la API REST, el puerto 2971 abre; el usuario confirma que se oyó la prueba desde el PC y desde la página H0.
- Añadido indicador de búferes/nivel de audio para diagnosticar Vosk sin parciales.
- Diagnóstico Vosk en tablet: entran búferes con nivel variable, pero siguen sin aparecer parciales; captura no parece el bloqueo.
- Autorizado por el usuario avanzar tareas no vocales antes de cerrar H0/T1; Vosk y verificaciones de kiosco/pantalla/visual quedan pendientes antes de H3 o despliegue final. T2 en curso.
- T2: añadido reloj en es-ES y tarjeta de tiempo con previsión horaria, máximas/mínimas, probabilidad de lluvia y calidad del aire europea; refresco cada 30 minutos y atribución Open-Meteo/CAMS. Pendiente verificación humana en la tablet.
- T2: corregida la altura de la tarjeta y los márgenes de temperatura/descripción tras revisar la captura de escritorio.
- T2: la fecha conserva minúsculas naturales de `es-ES` (día y mes).
- T2: verificación humana aprobada en tablet; ciudad real se configurará de forma privada en T6, sin publicarla en el repo.
- T3: implementadas IndexedDB, agenda por miembro y próximos días con cuenta atrás/aviso, lista de compra, metas semanales con saldo de puntos y backup JSON con confirmación de reemplazo. `node tools/validar.js`, `git diff --check` y pruebas en navegador pasan: alta y persistencia tras recarga, compra, metas, aviso de salida, eventos semanales, restauración de copia y rechazo de copia incompleta sin pérdida de datos. Pendiente verificación humana en tablet, especialmente legibilidad y persistencia tras reinicio eléctrico.
- T3: el usuario verifica en tablet añadir/tachar compra, añadir/completar meta y añadir evento familiar para el domingo. Se confirma que el contador de «Hoy» cuenta únicamente eventos de la fecha actual y debe seguir en cero para eventos futuros; no se cambia código. Pendientes: exportar/importar desde la tablet, legibilidad a distancia y persistencia tras reinicio eléctrico.

### fix
- T0: verificada la causa del fallo Vosk en `vosk-browser@0.0.5/dist/vosk.js`: faltaba el argumento `sampleRate` obligatorio, lo que provocaba un `TypeError` en embind y dejaba el worker sin reconocedor. `test-h0.html` pasa la tasa real del `AudioContext` y añade instrumentación de búferes/ausencia de parciales. H0-5 sigue pendiente de re-test en tablet; no se considera aprobado.

### docs
- T1 Pages: el run 16 validó y subió `github-pages`, pero `deploy-pages@v5.0.1` no encontró sus metadatos; la API confirmó que el artefacto sí existía y `DEP0040` era solo una advertencia. Sin modificar el workflow, el run 17 terminó correctamente y Pages devolvió HTTP 200 con el fix de Vosk publicado.

### fix
- T0: el re-test confirma que pasar `sampleRate` no basta para aprobar Vosk. Se añade a `test-h0.html` visibilidad de errores asincrónicos del worker, incluidos los mensajes de creación sin nombre de evento, y se evita que el aviso genérico los tape.

### docs
- Re-test H0 (2026-12-17): WallPanel devuelve `NotAllowed: Permission denied` en micrófono y Vosk, aunque Firefox captura audio; Vosk en Firefox tiene búferes pero no texto. TTS confirmado en ambos. La API radio-browser responde HTTP 503 `no available server` sin CORS desde el PC; Open-Meteo no se reportó fallando. H0-3, H0-5 y H0-6 permanecen sin aprobar.
- Seguimiento H0: el usuario confirma que Firefox ya reconoce voz con Vosk; no comunicó latencia, por lo que H0-5 queda parcial. WallPanel mantiene `NotAllowed: Permission denied`.
- [2026-12-17] WallPanel: documentada la fuente oficial de instalación (GitHub Releases v0.12.0), APKPure como espejo de respaldo de la misma versión y FreeKiosk como plan B; añadida la tarea T3.5 después de cerrar T3 y antes de T6/T4. Actualizadas las fuentes del proyecto y el catálogo de prompts.

### fix
- T3.5: reorganizada la interfaz según `render/tablon-dashboard.html`: navegación lateral con badge de compra, cabecera única con anillos, banner verde, tarjetas de miembro con eventos reales y próximos, y lista de compra con resumen y chips. Los formularios se mantienen en detalles desplegables; no se cambia el modelo de datos ni se añaden funciones de producto.
- T3.5: `node tools/validar.js` y `git diff --check` pasan. Pruebas de navegador a 1280×800 y 1920×1200 sin errores ni desbordamiento horizontal; se verificaron los flujos de evento, compra, metas, exportación e importación. Pendiente la revisión humana en tablet de la fidelidad y legibilidad a 2–3 m.

### docs
- T3: el usuario confirma que la tarea está verificada y funciona en la tablet; T3 pasa a HECHA. T3.5 pasa a EN VERIFICACIÓN HUMANA en `CONTEXT.md`.

### feat
- T8 (2026-12-19): integración del diseño IA v2.5 con las pantallas y flujos reales de agenda, compra, metas, configuración familiar, backup JSON y clima. Se conserva IndexedDB; las metas antiguas siguen siendo compatibles y el progreso de las nuevas actualiza puntos dentro de la transacción.
- T8 (2026-12-19): pruebas de navegador en escritorio sin errores de consola ni desbordamiento a 1280×800/1920×1200. Verificados eventos puntuales/recurrentes, compra, metas/puntos, miembros, backup/importación, clima y persistencia tras recarga. Falta validación táctil y de legibilidad en tablet.

### docs
- T8 reemplaza T3.5 como rediseño elegido; se documentan el esquema de metas y los criterios pendientes de T8/T9. No se migran datos del prototipo `localStorage`.
- 2026-12-19: Pages workflow run #23 finalizó correctamente; la URL publicada responde HTTP 200 con la versión T9.

### feat
- T9 (2026-12-19): temporizador de cocina persistido en IndexedDB, con presets, ajuste de minutos, pausa/reanudación, cancelación, cuenta atrás en la tarjeta de compra y aviso acústico/visual al terminar.
- T9 (2026-12-19): pruebas en navegador de inicio, controles y persistencia tras recarga; no se registraron errores de consola ni desbordamiento en los tamaños comprobados. Pendiente validar sonido y uso táctil en la tablet.
