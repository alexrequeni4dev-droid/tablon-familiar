---
name: t5-chatbot
agent: agent
description: T5 — H4: cadena LLM OpenRouter→NVIDIA→Groq + Ajustes para pegar claves + acciones
---

Tarea T5 — Hito H4 de `docs/03-plan-implementacion.md`. Con esta tarea se cierra la v1 "Núcleo Echo".

1. `js/voz/llm.js`: cadena OpenRouter → NVIDIA NIM → Groq (APIs OpenAI-compatibles; reintentos y conmutación por error/cuota; proveedor "ninguno disponible" → respuesta local amable). Patrones de `docs/02-arquitectura.md`.
2. Pantalla de Ajustes para pegar las 3 claves → localStorage. JAMÁS claves en el código ni en commits.
3. System-prompt es-ES que devuelve JSON de acciones (añadir a compra / crear evento / respuesta hablada); ejecutar acciones SOLO con confirmación visual previa.
4. DoD (aceptación H4): una pregunta real ("¿Cuándo acaba el segundo trimestre en España?") responde veraz vía LLM; agotado OpenRouter sigue NVIDIA; con los tres caídos el tablero sigue vivo; commit `feat(T5): chatbot en cadena (H4) — v1 completa`.
