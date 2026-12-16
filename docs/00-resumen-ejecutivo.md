# Tablón Familiar — Resumen ejecutivo

**Proyecto:** convertir una Huawei MediaPad M5 lite (Android 8 / EMUI 8, 4 GB / 64 GB, con servicios de Google) en un "Echo Show casero y libre": panel familiar + asistente de voz en español de España, siempre encendida en su soporte (nevera o mueble del televisor), sin domótica y con coste de licencias 0 €.

**Fecha del análisis:** 16 de diciembre de 2026. Todas las cifras y afirmaciones marcadas como "verificado" provienen de fuentes abiertas y contrastadas el mismo día; el resto se marca explícitamente como "a verificar en el dispositivo".

---

## 1. La idea en una frase

Una **PWA estática servida gratis en la nube**, ejecutada en la tablet dentro de **WallPanel** (kiosco libre Apache-2.0), con **voz offline (Vosk-WASM)**, **chatbot con cadena de LLM gratuitas (OpenRouter → NVIDIA → Groq)**, **clima y radio sin API key**, y **datos locales con exportación**. Sin servidores en casa, sin pagos, sin domótica.

## 2. Decisiones cerradas tras el debate

| # | Decisión | Elección |
|---|----------|----------|
| 1 | Forma de la app | **PWA servida gratis + WallPanel** como kiosco |
| 2 | Activación de voz | **Por fases**: botón grande en v1; palabra clave "Oye Tablón" como objetivo v2 |
| 3 | Motor LLM | **Cadena OpenRouter → NVIDIA NIM → Groq** con conmutación por error/cuota |
| 4 | Servidor en casa | **Ninguno**: 100 % nube gratuita + tablet |
| 5 | Datos | **Locales (IndexedDB) + exportación/importación JSON** |
| 6 | Música | **Radio gratuita (radio-browser) + MP3 locales** |
| 7 | Alcance v1 | **"Núcleo Echo"**: reloj + clima + calidad del aire + agenda + lista de la compra + chatbot de voz con TTS |
| 8 | Estilo visual | Como la imagen de referencia: tarjetas grandes redondeadas, un color vivo por módulo, legible a 2–3 m |
| 9 | Orientación | Horizontal (1920×1200), junto al televisor; diseño fluido para retrato en v2 |
| 10 | Perfil de desarrollo | Intermedio: plan por hitos, 2–3 semanas a varias horas/semana |

## 3. Arquitectura resumida

```
[Tablet MediaPad M5 lite · Android 8]
  └─ WallPanel (kiosco libre, Apache-2.0) ── muestra ──> PWA "Tablón" (GitHub Pages, https)
        │                                                │
        │ TTS nativo: POST 127.0.0.1:2971/api/command    │ STT: Vosk-WASM offline (es, 39 MB)
        │ {"speak": "..."} (voz de Google de Android)    │ getUserMedia(mic) → Web Worker
        │                                                │
        │ Salvapantallas/despertar por movimiento (cámara)│ Datos: IndexedDB + export JSON
        ▼                                                ▼
   [Nada de domótica]                        [Nube gratuita, sin claves en el código]
                                              ├─ Clima: Open-Meteo (sin key, CORS *)
                                              ├─ Radio: radio-browser (sin key, CORS *)
                                              └─ LLM: OpenRouter :free → NVIDIA NIM → Groq
                                                 (claves pegadas en Ajustes de la tablet,
                                                  guardadas solo en localStorage)
```

## 4. Qué hay en esta entrega

| Documento | Contenido |
|-----------|-----------|
| `01-analisis-alternativas.md` | Análisis exhaustivo: la tablet, los 5 enlaces aportados, alternativas evaluadas y por qué se descartaron |
| `02-arquitectura.md` | Arquitectura elegida en detalle: componentes, voz, datos, kiosco, configuración de la tablet |
| `03-plan-implementacion.md` | Plan por hitos (H0–H4) con criterios de aceptación, estructura de repo, uso de Copilot Free, riesgos y backlog v2 |
| `04-recursos-gratuitos.md` | Tabla maestra de servicios gratuitos con límites verificados y URLs |
| `05-prompts-vscode-copilot.md` | Kit de prompts para VS Code + Copilot: constitución autoritaria, prompt maestro con puertas humanas y prompts T0–T6 por hito |
| `06-cuestionario-configuracion.md` | Cuestionario de configuración inicial: 21 preguntas en 9 bloques con tipos, defectos y validaciones; destino exacto en IndexedDB; ejemplo JSON rellenado y lista de lo que NO se pregunta (con motivo) |
| `vscode-kit/` | Archivos listos para copiar al repo: `.github/copilot-instructions.md`, `.github/prompts/` (maestro + T0–T6 + plantilla), `CONTEXT.md`, `CHANGELOG.md` y `.gitignore` iniciales |
| `tools/` | Scripts para el PC (Windows 11): `preparar-repo` (estructura + copia de entregables), `validar` (guardián pre-push: secretos, sintaxis ES, referencias HTML), y `estado`/`recargar`/`hablar`/`despertar` vía la API REST de WallPanel + README |
| `render/` | **Render del estilo** buscado: `render-dashboard.png` y `render-asistente-voz.png` (1920×1200) + `tablon-dashboard.html` (maqueta interactiva) |
| `tablon-familiar-repo.zip` | **Todo lo anterior montado en la estructura final del repo** (más el `README.md` raíz): extraer sobre el clon y hacer el primer commit; incluye los dotfiles (`.github/`, `.gitignore`) y las carpetas vacías que llenará T1 |

## 5. Coste y presupuesto

- **Licencias y servicios: 0 €.** Todo son tiers gratuitos o software libre (Apache-2.0/MIT/GPL). El único coste real es la electricidad de la tablet (≈4–6 W en carga permanente, del orden de 1–2 €/mes a precios españoles de 2026; estimación, no dato verificado).
- Único elemento de pago en el radar: la licencia Fully Kiosk **Plus** (8,90 € + IVA, pago único por dispositivo) — **no es necesaria** con WallPanel, se menciona solo como alternativa de comfort.

## 6. Los 3 riesgos principales (y su mitigación)

1. **Rendimiento de Vosk-WASM en un Kirin 659** (2017). Mitigación: prueba H3 con el modelo pequeño; si no llega, recurrir a STT por API (Groq Whisper, 100 peticiones/día) o mantener la voz táctil.
2. **TTS vía REST local de WallPanel** (mixed-content/CORS). Mitigación: el bucle 127.0.0.1 está exento de bloqueo mixed-content en Chromium; se valida en H0 y hay 3 planes B (comando `audio`, TTS de Azure F0 vía Worker opcional, burbuja de texto sin voz).
3. **Cuotas diarias de LLM gratuitas** (50–100 peticiones/día por proveedor). Mitigación: cadena de 3 proveedores ≈ 250 peticiones/día combinadas + caché de respuestas frecuentes (clima, curiosidades) + cálculo local de las acciones familiares sin LLM.

## 7. El render del estilo buscado

Vista principal del tablero (estado 1) y el asistente de voz escuchando (estado 2), fiel a la imagen de referencia aportada:

| Estado 1 — Tablero "Núcleo Echo" | Estado 2 — "Te escucho…" |
|---|---|
| ![Tablón — vista dashboard](render/render-dashboard.png) | ![Tablón — asistente de voz](render/render-asistente-voz.png) |

La maqueta interactiva está en `render/tablon-dashboard.html` (abrir en el navegador del PC; el botón "Oye Tablón" del dock alterna el estado 2). La paleta exacta extraída de la imagen de referencia (variables CSS ya documentadas en la maqueta): fondo `#F4F4F5`, tarjetas blancas, banner verde `#2E9B3E`, colores por miembro azul `#3B82F6` / magenta `#D6246E` / verde `#16A34A` / naranja `#EA580C`, tarjeta de curiosidad lavanda `#EEF0FB`.

## 8. Siguiente paso inmediato

Ejecutar el **Hito H0** del plan (1–2 h, sin escribir código): instalar WallPanel en la tablet, abrir una página de pruebas y validar los 6 puntos técnicos (micrófono, Vosk, TTS local, Open-Meteo, permanencia de pantalla y arranque). Con eso, el proyecto queda de-risked antes de invertir un solo fin de semana de desarrollo.

**Repositorio del proyecto:** https://github.com/alexrequeni4dev-droid/tablon-familiar (público; la PWA se publicará en https://alexrequeni4dev-droid.github.io/tablon-familiar/ con la tarea T1).
