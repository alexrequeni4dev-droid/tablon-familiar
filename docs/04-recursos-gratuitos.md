# 04 · Guía de recursos gratuitos (tabla maestra)

Todas las cifras fueron contrastadas el **16/12/2026**. Convención: **[V]** = leído en documentación oficial o probado en vivo ese día · **[Vs]** = fuente secundaria seria contrastada · **[NV]** = pendiente de verificar con cuenta propia o en el dispositivo.

## 1. Inteligencia artificial (LLM / STT / TTS)

| Servicio | Qué da gratis | Límites actuales | URL de verificación | Estado |
|---|---|---|---|---|
| **OpenRouter** | Modelos `:free` (hoy: `z-ai/glm-5.3:free` 1M ctx, `nvidia/nemotron-3.5-super-vl:free`, `google/gemma-4-31b-it:free`…) | 20 req/min y **50 req/día** (cuenta sin saldo); 1.000 req/día con ≥10 $ cargados (pago opcional) | openrouter.ai/docs/api-reference/limits · openrouter.ai/api/v1/models | [V] |
| **NVIDIA NIM** | Endpoints "Free Endpoint" (OpenAI-compatible), incl. chat multimodal | ~**40 req/min** por modelo, sin cobro por token; créditos de bienvenida caducan a 30 días | build.nvidia.com/models (FAQ) · foros developer.nvidia.com | [V] |
| **Groq** | Chat (gpt-oss-120b/20b, qwen3.8-27b) + **Whisper** STT | Desde 14-dic-2026: 10 req/min y **100 req/día** por modelo; Whisper además 30 min/h y **2 h de audio/día** | console.groq.com/docs/rate-limits (403 desde la red de este entorno; contrastado vía klymentiev.com, actualizado 1-dic-2026) | [Vs] — confirmar en tu consola |
| **Google Gemini (AI Studio)** | Free tier de Flash vigentes (3.8/3.6/3.5-Lite…) + `gemini-transcribe-1` (STT): 30 RPM / 300 RPD | Las RPM/RPD de los modelos de chat ya no se publican (se ven al crear la cuenta) | ai.google.dev/gemini-api/docs/rate-limits | [V parcial] |
| **Azure Speech F0** | TTS neuronal + STT | **0,5 M caracteres/mes** de TTS + **5 h/mes** de STT | azure.microsoft.com/pricing/details/speech | [V] |
| **Pollinations** | LLM sin clave | 1 respuesta **cada 45 s por red** (probado en vivo) | text.pollinations.ai | [V] — solo plan C |
| **edge-tts** (rany2/edge-tts) | Voces neuronales de Edge (es-ES Elvira/Álvaro) sin coste | Sin cuota publicada; servicio **no oficial**; requiere host Python | github.com/rany2/edge-tts | [V repo] — opcional |

## 2. Datos "sin clave" (CORS abierto)

| API | Uso | Límites | Verificación | Estado |
|---|---|---|---|---|
| **Open-Meteo Forecast** | Clima actual/horario/diario | 600 req/min, 5.000/h, <10.000/día; **no comercial**; CC-BY 4.0 | Respuesta en vivo con `access-control-allow-origin: *` | [V] |
| **Open-Meteo Air Quality** | PM10/PM2.5/_polen + índice europeo | Mismo régimen | Igual: CORS `*` en vivo | [V] |
| **radio-browser** | Directorio de emisoras de radio | Libre y autoalojable; servidores por DNS `all.api.radio-browser.info` | CORS `*` verificado con `Origin` externo | [V] |

## 3. Infraestructura gratuita

| Servicio | Qué da | Límites | URL | Estado |
|---|---|---|---|---|
| **GitHub Pages** | Hosting estático de la PWA | Repos públicos; sitio ≤1 GB; **100 GB/mes** de ancho de banda; 10 builds/h; **uso no comercial** | docs.github.com/pages limits | [V] |
| **Cloudflare Pages** | Alternativa de hosting | **500 builds/mes**, 20.000 archivos/sitio, 25 MiB/archivo | developers.cloudflare.com/pages/platform/limits | [V] |
| **Cloudflare Workers** | Proxy opcional (oculta claves, RSS, TTS) | **100.000 req/día**, 10 ms CPU/invocación | developers.cloudflare.com/workers/platform/limits | [V] |
| **Supabase** | BD/sincronía futura (v2) | **500 MB** BD, **50.000 MAU**, 1 GB archivos, 5 GB egress; 500.000 invocaciones de Edge Functions/mes [Vs] | supabase.com/pricing · supabase.com/docs/guides/functions/limits | [V] / [Vs] |

## 4. Software libre de referencia (todo auditado)

| Proyecto | Licencia | Papel en el plan | URL |
|---|---|---|---|
| **WallPanel** | Apache-2.0 | Kiosco de la tablet: launcher, TTS por REST (`{"speak"}`), salvapantallas con despertar por movimiento, cámara y sensores. **Repo archivado el 5-5-2025**; el mantenedor dejó el proyecto y ofreció transferirlo. Última release **v0.12.0 del 8-10-2023**. El APK universal oficial `WallPanelApp-prod-universal-v0.12.0.apk` pesa 9.630.985 bytes (≈9,18 MiB). Ficha de Google Play no disponible (404 comprobado el 17-12-2026). **Instalación oficial actual: APK de GitHub Releases** (sideload). Android 4.4+ | [GitHub Releases](https://github.com/TheTimeWalker/wallpanel-android/releases) · [wallpanel.xyz](https://wallpanel.xyz) |
| **vosk-browser** | Apache-2.0 | STT offline en WebView (WASM en Worker); CDN disponible | github.com/ccoreilly/vosk-browser |
| **Vosk modelo es-0.42 (small)** | Apache-2.0 | Modelo español de 39 MB | alphacephei.com/vosk/models |
| **rustpotter-web** | Apache-2.0 | Palabra clave WASM entrenable (v2: "Oye Tablón") | github.com/GiviMAD/rustpotter-wasm |
| **NathanLenias HA-Tablet-Dashboard** | MIT | Plantilla de diseño kiosco (rail + reloj + modo sueño; "una página sin build") | github.com/NathanLenias/Home-Assistant-Tablet-Dashboard |
| **MagicMirror²** | MIT | Referencia de módulos (calendario ICS, clima con Open-Meteo de serie, noticias); requiere Node 24/7 | github.com/MagicMirrorOrg/MagicMirror |
| **Grocy** | MIT | Referencia de gestión del hogar (requiere servidor; grocy-desktop en Windows) | github.com/grocy/grocy |
| **GroceryGenius** | GPL-3.0 | Lista de compra offline (app aparte de respaldo) | github.com/DanielRendox/GroceryGenius |
| **RadioDroid** | GPL | Referencia del uso de radio-browser en Android | github.com/segler-alex/RadioDroid |
| **whisper-web** | (base Apache-2.0) | Whisper en navegador — descartado por hardware | github.com/xenova/whisper-web |
| **family-os** / **graber-hub** | — / MIT | "Echo familiar" self-hosted — futuro con servidor | github.com/onurceri/family-os · github.com/JasonGraber/graber-hub |
| **FreeKiosk** | MIT (según sitio) | Kiosco alternativo más joven | github.com/RushB-fr/freekiosk |

> **Instalación y plan B del kiosco [verificado 17-12-2026]:** fuente oficial: el APK universal de [GitHub Releases](https://github.com/TheTimeWalker/wallpanel-android/releases/tag/v0.12.0) (v0.12.0). Espejo de terceros de respaldo: [APKPure](https://apkpure.net/es/wallpanel/xyz.wallpanel.app), cuyo listado muestra la misma v0.12.0 y 9,1 MB; se verificó la ficha, no el binario ni su firma. APKPure puede volver a firmar APKs; antes de instalar desde el espejo, comprobar que el paquete sea `xyz.wallpanel.app` y no instalar sobre la aplicación actual si la firma difiere. La instalación ya existente y funcional no se toca. Guardar una copia local del APK fuera del repo público. Si WallPanel deja de servir: **FreeKiosk** (Android 8+, según su README) o Chrome fijado como plan B de voz. En EMUI, en Batería → Inicio de aplicaciones, desactivar «gestionar automáticamente» para WallPanel, permitir inicio automático y ejecución en segundo plano y excluirlo de la optimización de batería [V: soporte Huawei; nombres exactos y ruta en EMUI 8 no verificados en la tablet].

**Kioscos descartados con motivo:** Fully Kiosk Browser —freemium; el modo kiosco, REST/JS API y salvapantallas son de la licencia **PLUS (8,90 € + IVA pago único)** [V: fully-kiosk.com]; útil solo si algún día se quiere pagar por comfort.

## 5. Herramientas del stack

| Herramienta | Límite free verificado | Notas |
|---|---|---|
| **GitHub Copilot Free** | **2.000 completaciones/mes** [V: docs.github.com/es]; además "GitHub AI Credits" mensuales de cifra no publicada | Completaciones y next-edit no consumen créditos; los chats/modos de agente sí |
| **VS Code** | Sin límite | — |
| **Chrome en Android 8** | v138 = última compatible [V: Google/chromium-dev] | Congelado pero funcional; plan B de voz con Web Speech API |

## 6. Compatibilidad web clave para la tablet

| API | Chrome (Android 8) | WebView (WallPanel) | Fuente |
|---|---|---|---|
| `getUserMedia` (mic) | Sí | Sí (con permiso gestionado por la app kiosco) | MDN / caniuse |
| `SpeechRecognition` (STT nativo) | Sí (con red) | **NO soportado** | caniwebview.com/features/web-feature-speech-recognition [V] |
| `speechSynthesis` (TTS nativo) | Sí | **NO soportado** → usar `speak` de WallPanel | StackOverflow 71574756 · docs.responsivevoice.org [V] |
| WASM (Vosk) / IndexedDB / PWA / Web Audio | Sí | Sí | MDN / caniuse |

## 7. Checklist de cuentas a crear (todo gratuito, ~20 min)

1. **GitHub** (repo público + Pages + Copilot Free).
2. **OpenRouter** (crear cuenta → API key; guardar en Ajustes de la tablet).
3. **NVIDIA build.nvidia.com** (cuenta developer → "Generate API Key"; endpoint `https://integrate.api.nvidia.com/v1`).
4. **Groq** (console.groq.com → API key).
5. Opcionales: Google AI Studio (Gemini), Azure (si se quiere el TTS de calidad F0), Cloudflare (Workers/Pages).

**Hábito trimestral:** re-abrir las URLs de la columna "verificación" y actualizar `04-recursos-gratuitos.md` con las cuotas vigentes (apunta la fecha del chequeo). Los servicios free cambian cuotas sin avisar; Groq ya recortó de 1.000 a 100 req/día el 14-dic-2026 [Vs].
