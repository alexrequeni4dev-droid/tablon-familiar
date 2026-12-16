---
name: t4-voz
agent: agent
description: T4 — H3: Vosk-WASM en Worker + intenciones locales + TTS WallPanel con fallback
---

Tarea T4 — Hito H3 de `docs/03-plan-implementacion.md`.

1. `js/voz/stt.js`: Vosk-WASM en Web Worker con el modelo es (39 MB) servido desde `models/` o CDN, con caché; botón grande "Oye Tablón" y overlay "Te escucho…" como el render 2.
2. `js/voz/intenciones.js`: intenciones locales por regex (compra, agenda, clima, hora, radio, temporizador) — funcionan SIN LLM y SIN red.
3. `js/voz/tts.js`: `POST http://127.0.0.1:2971/api/command` con `{"speak":"..."}` usando `mode:'no-cors'` + `Content-Type: text/plain;charset=UTF-8`; burbuja de texto como fallback visible.
4. DoD (aceptación H3): "Añade pan integral a la compra" funciona en modo avión; la tablet contesta por voz (o burbuja si el TTS REST falla); sin errores de consola; commit `feat(T4): voz local (H3)`.
