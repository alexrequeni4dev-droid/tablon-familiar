---
name: t3-datos
agent: agent
description: T3 — H2: IndexedDB + pantallas Hoy/Compra/Metas/Próximos + export/import JSON
---

Tarea T3 — Hito H2 de `docs/03-plan-implementacion.md`.

1. `js/datos.js`: IndexedDB con los almacenes del esquema (`eventos`, `items`, `metas`, `ajustes`) + export/import JSON (patrones de `docs/02-arquitectura.md`).
2. Pantallas: Hoy (agenda por miembro), Lista de la compra (marcar/añadir), Metas semanales (anillos), Próximos días; banner "próximo evento" con cuenta atrás y aviso "sal en X min".
3. DoD (aceptación H2): añadir "Reunión el jueves a las 16:00" desde la tablet en <30 s; exportar/importar funciona (archivo JSON); una recarga de la tablet no pierde datos; commit `feat(T3): datos y pantallas (H2)`.
