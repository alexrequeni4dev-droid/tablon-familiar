---
name: t6-configuracion
agent: agent
description: T6 — H2+: asistente de configuración inicial (casa, personas, ciudad) + Ajustes editables
---

Tarea T6 — asistente de configuración inicial. La especificación EXACTA de preguntas, tipos, defectos, validaciones y destinos es `docs/06-cuestionario-configuracion.md`: PROHIBIDO añadir, quitar o reordenar preguntas sin orden expresa del dueño.

1. `js/configuracion.js` (archivo nuevo, ya anunciado en `docs/03-plan-implementacion.md` §2): si `ajustes.v1configurado` no existe → lanzar el asistente B0→B1→B2→"Extras" (opcional, con "Saltar")→B9 recap y guardar. UI táctil es-ES de la constitución (§3.5): botones grandes, chips, 3 bloques obligatorios y defectos para el resto.
2. Escribir en IndexedDB los destinos exactos de 06 §4 (`ajustes.casa/personas/clima/tareas/premios/puntos/voz/pantalla` + semillas `eventos`/`items`) y marcar `v1configurado=true`.
3. "Ajustes → Configuración" reutiliza las mismas pantallas para editar todo cuando ya está configurado (sin recap); unificar: `js/clima.js` y la agenda leen `ajustes.clima` y `ajustes.personas` (`config.js` queda como respaldo).
4. Validar lo de 06 §3: fecha de cumpleaños real y no futura, color único por persona, aviso si no hay adulto, ciudad resuelta por el geocoder de Open-Meteo.
5. DoD: tras "borrar datos del sitio" en Chrome, la primera carga lanza el asistente; completar lo obligatorio y saltar el resto deja el tablón funcional con defectos; reeditar desde Ajustes cambia saludo y clima; sin errores de consola en Chrome 138; commit `feat(T6): asistente de configuración (H2+)`.
