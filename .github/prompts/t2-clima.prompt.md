---
name: t2-clima
agent: agent
description: T2 — H1 completo: reloj gigante + clima Open-Meteo + diseño fiel al render
---

Tarea T2 — Hito H1 de `docs/03-plan-implementacion.md` (segunda mitad).

1. `index.html` con la disposición de `render/tablon-dashboard.html` (misma paleta, tarjetas y tamaños): reloj gigante + fecha; clima actual + franja horaria + calidad del aire.
2. `js/clima.js`: Open-Meteo forecast + air-quality, SIN key, coordenadas de `config.js`; refresco cada 30 min con caché en IndexedDB y render inmediato de lo cacheado al arrancar.
3. `js/kiosco.js`: brillo nocturno básico (clase CSS según hora).
4. DoD (aceptación H1): legible a 2–3 m; el clima se actualiza solo cada 30 min; tras recarga de la tablet todo vuelve sin datos perdidos; sin errores de consola en Chrome 138; commit `feat(T2): reloj y clima (H1)`.
