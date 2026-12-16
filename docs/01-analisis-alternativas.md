# 01 · Análisis y alternativas

Este documento recoge el análisis exhaustivo del proyecto: requisitos, la tablet y sus limitaciones reales, la revisión de los enlaces aportados, las alternativas evaluadas (con proyectos concretos y sus licencias) y la justificación de la solución elegida.

> Convención: **[V]** = verificado el 16/12/2026 sobre la fuente citada · **[NV]** = no verificado (a comprobar en el dispositivo o cuenta).

---

## 1. Requisitos recogidos del encargo

1. Reutilizar una tablet Huawei antigua (EMUI 8, Android 8, 4 GB RAM, 64 GB ROM, con servicios de Google).
2. Dashboard familiar + chatbot tipo **Amazon Echo Show con Alexa**, operable **por voz y por táctil**.
3. Funciones: agenda, recordatorios, listas de la compra, metas, música, clima, alarmas, temporizadores, consultas escolares y de actualidad. **Nada de domótica** (explícito).
4. Interfaz en **español de España**, sencilla y colorida, **legible a 2–3 m**, pensada para soporte sobre la nevera o junto al televisor.
5. Dispositivo **siempre en corriente + wifi, sin entrar en reposo**.
6. **Recursos gratuitos / de libre distribución.**
7. Stack de desarrollo: Windows 11 + VS Code + GitHub Copilot Free + Linux headless solo como último recurso; APIs de NVIDIA/OpenRouter "siempre :free".
8. Información veraz, contrastada y actualizada: sin alucinaciones.

## 2. La tablet: qué es exactamente y qué implica

Identificada como **Huawei MediaPad M5 lite de 10,1"** [V]:

| Característica | Valor | Implicación para el proyecto |
|---|---|---|
| Pantalla | 10,1" IPS **1920×1200** (16:10) [V, specs Huawei] | Render y UI a 1920×1200; legible a 2–3 m con tipografía ≥ 20 px |
| SoC | Kirin 659, 8× Cortex-A53 (4×2,36 + 4×1,7 GHz) [V] | Potencia justa: WASM de Vosk puede ir lento; nada de Whisper en navegador |
| RAM / almacenamiento | 4 GB / 64 GB (+ microSD 256 GB) [V] | Sobra para una PWA + modelo Vosk de 39 MB |
| Sistema | Android 8.0 + EMUI 8.0, **con GMS** (Play Store) [V] | Instala apps; WebView actualizable hasta su última versión compatible |
| Batería | 7.500 mAh [V] | Siempre en carga: activar protección de batería si EMUI la ofrece [NV] |

**Limitaciones críticas del navegador (verificadas, condicionan el diseño):**

- **Chrome 138 es el último que soporta Android 8/9**; desde Chrome 139 se exige Android 10 [V: hilo oficial de Google y chromium-dev]. El navegador seguirá funcionando, congelado. No impide nada de lo que necesitamos (WASM, IndexedDB, PWA).
- **En WebView (motor de los kioscos: WallPanel, Fully, FreeKiosk) NO funciona `SpeechRecognition`** [V: caniwebview.com/features/web-feature-speech-recognition] **ni `speechSynthesis`** [V: StackOverflow 71574756 y docs de ResponsiveVoice]. Es decir: en un kiosco WebView, ni el STT ni el TTS "de Chrome" sirven; hay que llevar voz por otra vía (Vosk-WASM para oír, TTS nativo de WallPanel para hablar, o APK).
- En **Chrome (app de navegador)** sí funcionan ambos [V: MDN/compatibilidad]; es nuestro "plan B" de voz sin escribir código nativo.

## 3. Revisión de los enlaces aportados (enlaces-recursos.txt)

### 3.1 josesoto.ai — guía "dashboard familiar con Marco/Frameo" [V: página leída]

- Qué es: guía real (del autor del blog) para convertir un **marco de fotos digital barato** con Android 6 y root en panel familiar: calendario con citas por miembro, clima, lista de compras compartida con el móvil, reloj y cuenta atrás. Usa Open-Meteo, direcciones secretas iCal de Google Calendar, ADB, un servidor Node opcional y **Claude Code (de pago)** como asistente de programación.
- Qué reutilizamos: el **patrón funcional** queda validado (web propia + Open-Meteo + ICS + lista compartida); usamos Copilot Free en lugar de Claude.
- Qué descartamos: el marco chino con Android 6/root (nosotros partimos de una tablet mejor y con GMS) y el flujo con suscripción de pago.

### 3.2 github.com/NathanLenias/Home-Assistant-Tablet-Dashboard [V: repo leído]

- Qué es: **una única página web "vanilla"** (sin frameworks ni build: `index.html` + CSS + JS + `config.exemple.js`) para una tablet en pared conectada a Home Assistant por su WebSocket API. MIT, agosto 2026.
- Qué reutilizamos: es nuestra **plantilla de diseño/UX kiosco**: rail lateral de información + reloj grande + dock de paneles, **modo sueño** (se desvanece a negro con el reloj), fondo con Ken Burns, filosofía "una página, sin build" y el patrón `config.js` para configurar sin tocar código. Su clima ya usa **Open-Meteo sin key** (valida el enfoque).
- Qué descartamos: toda la capa de datos (HA), porque el proyecto exige **cero domótica**.

### 3.3 fixtse.com/es/blog/smart-home-tablet [V: artículo leído]

- Qué es: montaje de tablet (Tab S6 Lite) como panel de Home Assistant con **Fully Kiosk Browser**, Google Fotos como salvapantallas y voz por Stream Assist.
- Qué reutilizamos: la **checklist de configuración kiosco** (evitar suspensión, arranque al reiniciar, "considerar en uso al reproducir audio", interfaz JavaScript…) que trasladamos a WallPanel.
- Qué descartamos: el ecosistema HA (Stream Assist, Browser Mod) y la dependencia de las funciones de pago de Fully.

### 3.4 fixtse.com/es/blog/azure-tts-stt [V: artículo leído]

- Qué es: TTS/STT gratuitos para asistente de voz en Home Assistant vía **Azure Speech (Wyoming Microsoft TTS/STT)** con OpenWakeWord.
- Qué reutilizamos: Azure Speech como **opción de calidad** (su nivel F0 gratuito: **0,5 M caracteres/mes de TTS + 5 h/mes de STT** [V: página de precios de Azure]).
- Qué descartamos: la vía Wyoming (requiere servidor HA). Con la arquitectura sin servidor, Azure solo entraría como TTS opcional tras un proxy gratuito.

### 3.5 consumer.huawei.com/es/tablets/mediapad-m5-lite/specs [V: specs confirmadas vía caché/buscadores]

- Pantalla 10,1" 1920×1200 IPS, Kirin 659, 3/4 GB RAM, 32/64 GB, microSD 256 GB (tabla del punto 2).

## 4. Alternativas evaluadas (proyectos reales, verificados)

| Alternativa | Qué es | Licencia | ¿Cabe sin servidor? | Veredicto |
|---|---|---|---|---|
| **MagicMirror²** (github.com/MagicMirrorOrg/MagicMirror) | Dashboard de pared clásico: reloj, calendario ICS, clima (proveedor Open-Meteo **de serie**), "compliments", noticias. Necesita Node ejecutándose en algún equipo | MIT [V] | **No** (requiere Node 24/7, p. ej. `node serveronly` en el PC) | Descartado por la decisión "sin servidor". Tomamos ideas de layout y su lista de proveedores como referencia |
| **NathanLenias HA-Tablet-Dashboard** | (Ver 3.2) | MIT [V] | Sí como diseño; su capa de datos no | **Aprovechado como plantilla de diseño** |
| **family-os** (github.com/onurceri/family-os) | El proyecto "llave en mano" más parecido al objetivo: calendario familiar, tareas, compras, menú, **pantalla de cocina** y agente IA (Hermes) con tool-calls | Licencia no extraída [NV] | No (pensado para Raspberry Pi) | Descartado hoy; **apunta para el futuro** si algún día hay un mini-servidor |
| **graber-hub** (github.com/JasonGraber/graber-hub) | "Family command center" para pantalla en pared: agenda, chores, cuenta atrás, fotos, clima y control por voz; servidor pensado para Raspberry Pi | MIT [V] | No | Igual que family-os: referencia futura |
| **kiosk-satellite** (github.com/jxlarrea/kiosk-satellite) | APK satélite de voz para kioscos con HA: voz nativa, música sincronizada, fotos; "free for personal use" | Propia [V] | Atado a HA | Solo inspiración de producto (es el "Echo casero" con mejor pinta); fuera por domótica |
| **Grocy** (github.com/grocy/grocy) + grocy-desktop | ERP del hogar: compra, recetas, stock, tareas. PHP+SQLite; en Windows puede correr como app de escritorio | MIT [V] | Solo como app aparte en el PC | No encaja en "todo en la tablet"; mantenido como alternativa de gestión profunda |
| **GroceryGenius** (github.com/DanielRendox/GroceryGenius) | App Android **offline** (Kotlin, Material You) para lista de la compra | GPL-3.0 [V] | Sí, como app separada | Alternativa si la lista propia decepciona; nuestro módulo cubre esto |
| **Fully Kiosk Browser** | Kiosco comercial freemium; Kiosk Mode, REST/JS API, salvapantallas y detección de movimiento son PLUS | Freemium; PLUS **8,90 € + IVA** pago único [V] | Sí | **Descartado por presupuesto** (el modo kiosco real es de pago); WallPanel lo sustituye gratis |
| **WallPanel** (github.com/TheTimeWalker/wallpanel-android) | Kiosco para dashboards web: app de inicio, salvapantallas con despertar por movimiento/cara, cámara, sensores, **TTS de Google por HTTP/MQTT**, control por REST | **Apache-2.0** [V: LICENSE del repo] | Sí | **ELEGIDO** (ver 02-arquitectura) |
| **Chrome fijado** (con "fijar pantalla" nativo) | Navegador con Web Speech API completa (STT y TTS de Google) | Gratis | Sí | **Plan B** de voz: sin autoarranque ni salvapantallas, pero rescatable en H0 |
| **vosk-browser** (github.com/ccoreilly/vosk-browser) | STT offline en el navegador (WASM en Web Worker); modelo español pequeño de 39 MB; CDN disponible | Apache-2.0 [V] | Sí | **ELEGIDO** para STT offline |
| **whisper-web** (github.com/xenova/whisper-web) | Whisper 100 % en navegador con Transformers.js | (base Apache-2.0) [NV] | Sí | Descartado: demasiado pesado para el Kirin 659 |
| **rustpotter-web** (github.com/GiviMAD/rustpotter-wasm) | Palabra clave en WASM, entrenable con muestras propias | Apache-2.0 [V] | Sí | Reservado para **v2** ("Oye Tablón") |
| **RadioDroid** (github.com/segler-alex/RadioDroid) | App de radio Android basada en radio-browser | GPL | Como app aparte | Referencia de código para nuestro módulo de radio |
| **Pollinations** (text.pollinations.ai) | LLM sin clave | Gratis | Sí | Descartado como canal principal: límite duro **1 respuesta cada 45 s por red** [V: probado en vivo]; solo plan C |
| **Leon-AI** (github.com/leon-ai/leon) | Asistente personal open source (Node, servidor) | MIT [V] | No | Descartado sin servidor |

**Conclusión del análisis:** no existe un "Echo Show familiar libre" llave en mano que funcione solo con una tablet y sin servidor; los que más se acercan (family-os, graber-hub, kiosk-satellite) exigen un equipo corriendo 24/7 y/o Home Assistant. La vía correcta para los requisitos (0 €, 0 servidores, 0 domótica) es **componer piezas** ya hechas: WallPanel + PWA propia + Vosk-WASM + cadena de LLM gratuitas + APIs sin clave (Open-Meteo, radio-browser).

## 5. Decisiones de stack y por qué

| Capa | Elegido | Por qué frente a las alternativas |
|---|---|---|
| Envoltorio de la tablet | **WallPanel** | Gratuito y Apache-2.0 (vs Fully: 8,90 € por el modo kiosco). Aporta TTS nativo por HTTP y despertar por movimiento, que ni Chrome fijado ni FreeKiosk dan de serie |
| App | **PWA estática sin build** (vanilla JS) | Ajustada al stack (VS Code + Copilot Free): se actualiza con `git push`; sin Node/npm en Windows; actualizable desde el sofá. Un APK (Capacitor/Kotlin) queda como escalada futura si WebView decepciona |
| Hosting | **GitHub Pages** (repo público) | 0 € y flujo git directo; límites holgados (1 GB sitio, 100 GB/mes) [V]. Cloudflare Pages como alternativa si se quiere CI/CD más flexible |
| STT | **Vosk-WASM (modelo es 39 MB)** | Offline y sin cuota; WebView no tiene Web Speech API [V]; Whisper-WASM no cabe en el hardware |
| TTS | **REST de WallPanel** (`{"speak": ...}`) | Voz de Android gratis, sin cuota; en Chrome-fijado sería `speechSynthesis`; Azure F0 solo como upgrade opcional |
| LLM | **Cadena OpenRouter → NVIDIA NIM → Groq** | ~250 respuestas/día combinadas con conmutación por error; cada proveedor por sí solo tiene cuotas diarias justas (50–100/día) [V] |
| Clima | **Open-Meteo** (+ air quality) | Sin API key, CORS `*` **verificado en vivo**, límite 600/min y <10.000/día [V] |
| Música | **radio-browser + MP3 locales** | API libre con CORS `*` **verificado en vivo** [V]; Spotify/YT Music implican cuentas y sin control por voz |
| Datos | **IndexedDB + export JSON** | Privacidad total y cero mantenimiento; Supabase free queda como v2 si se quiere sincronizar con móviles |

Los detalles técnicos completos de cada capa, con los números exactos de cuotas y las URLs de donde salen, están en `02-arquitectura.md` y `04-recursos-gratuitos.md`.
