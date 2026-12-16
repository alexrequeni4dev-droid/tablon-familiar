---
name: t0-pruebas
agent: agent
description: H0 — página única de pruebas de la tablet (mic, Vosk, TTS, APIs) + plan de pruebas
---

Tarea T0 — Hito H0 de `docs/03-plan-implementacion.md`. Sin código de producto.

1. Crea `test-h0.html` en la raíz (sin build, vanilla JS en módulos ES, es-ES, botones táctiles ≥64 px) con 4 pruebas separadas:
   a) **Micrófono**: `getUserMedia` + medidor de nivel (AnalyserNode); mensaje claro si el permiso falla.
   b) **Vosk**: cargar vosk-browser y el modelo es por CDN; transcribir frases cortas mostrando texto reconocido y latencia en ms.
   c) **TTS WallPanel**: campo "IP de la tablet" (persistido en localStorage) + botón que hace `POST http://<ip>:2971/api/command` con `{"speak":"Hola familia"}` usando `mode:'no-cors'` y `Content-Type: text/plain;charset=UTF-8`; indicar si se envió o falló.
   d) **APIs**: fetch a Open-Meteo (forecast) y radio-browser; mostrar un dato real de cada una.
2. Crea `docs/plan-de-pruebas-H0.md` con las 6 pruebas de H0 (las 4 anteriores + las 2 manuales: kiosco WallPanel tras reinicio y pantalla viva 8 h), con columnas Fecha / Resultado / Notas.
3. DoD: la página funciona servida por http (p. ej. `python -m http.server` o Live Server) sin errores de consola; commit `feat(T0): página y plan de pruebas H0`.
