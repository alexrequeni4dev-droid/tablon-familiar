# 03 · Plan de implementación

Plan por hitos calibrado a perfil **intermedio** (varias horas/semana, código propio con ayuda de GitHub Copilot Free). Total estimado: **30–38 h** ≈ **2–3 semanas** a ese ritmo. La regla de oro: **H0 antes que nada** — validar la tablet con 1–2 h y sin escribir código de producto.

---

## 1. Entorno de trabajo en Windows 11

| Herramienta | Papel | Detalle / límites verificados |
|---|---|---|
| **VS Code** | Editor | Extensiones: Prettier, ESLint, Live Server (previsualizar la PWA en el PC), GitLens |
| **GitHub Copilot Free** | Copiloto de código | **2.000 completaciones/mes** (texto oficial de docs.github) [V]; además una asignación mensual de "GitHub AI Credits" cuya cifra exacta no se publica [V: docs]. Consecuencia práctica: usar Copilot para bloques puntuales y no dejarlo en "auto-suggest" continuo |
| **Git + GitHub** | Control de cambios y hosting | Repo público → **GitHub Pages** gratis (1 GB de sitio, 100 GB/mes de ancho de banda) [V] |
| Node.js | **Opcional** | La PWA no tiene build (vanilla JS); Node solo si algún día se quiere tooling (Prettier, tests, GH Actions) |
| Linux headless | **No necesario** | Reservado como último recurso futuro (servir Grocy, edge-tts, MagicMirror) |

**Cómo usar Copilot Free sin agotarlo:**
- Pedirle **plantillas puntuales** ( IndexedDB wrapper, llamadas fetch con retry, parser de ICS, tests) y no autocompletado permanente.
- Guardar los prompts que funcionen en `docs/prompts.md` (se convierten en "biblioteca" propia).
- Escribir a mano la lógica de negocio (es corta) y usar Copilot para lo repetitivo y los tests.

## 2. Estructura de repo propuesta

```
tablon-familiar/
├─ index.html                # una página, sin build (filosofía NathanLenias)
├─ config.ejemplo.js         # copiar a config.js (miembros, ciudad, radios favoritas)
├─ css/  estilo.css           # diseño del render (paleta documentada como variables CSS)
├─ js/
│  ├─ datos.js               # IndexedDB + export/import JSON
│  ├─ configuracion.js       # asistente de 1er arranque + Ajustes (docs/06-cuestionario-configuracion.md)
│  ├─ clima.js               # Open-Meteo forecast + air-quality (poll 30 min)
│  ├─ agenda.js, compra.js, metas.js, radio.js
│  ├─ voz/
│  │  ├─ stt.js              # vosk-browser en Web Worker
│  │  ├─ tts.js              # WallPanel speak + burbuja fallback
│  │  ├─ intenciones.js       # regex/slots de comandos familiares
│  │  └─ llm.js               # cadena OpenRouter→NVIDIA→Groq
│  └─ kiosco.js               # brillo nocturno, wake, salud del kiosco
├─ assets/  iconos.svg, sonidos/beep.mp3
├─ models/  vosk-model-small-es-0.42 (39 MB, Apache-2.0)
├─ docs/    estos .md + prompts.md
└─ .github/workflows/        # (v2) Action diaria: RSS→JSON para noticias
```

**Publicación:** push a la rama `main` → GitHub Pages sirve `https://alexrequeni4dev-droid.github.io/tablon-familiar/`. WallPanel en la tablet recarga sola tras el `reload` (o se recarga al pasar por delante, con el despertar por movimiento).

## 3. Hitos

### H0 — Validación de la tablet (1–2 h, sin código de producto) ← **empezar AQUÍ**

Crear `docs/plan-de-pruebas-H0.md` con 6 pruebas y anotar el resultado:

| # | Prueba | Cómo | Aprobado si |
|---|--------|------|-------------|
| 1 | Kiosco | Instalar WallPanel (APK del repo o Play), fijar URL de una página de pruebas, marcar como app de inicio | Tras reiniciar, la tablet vuelve sola al tablón |
| 2 | Pantalla | Activar "Stay awake" (opciones de desarrollador) + salvapantallas nocturno de WallPanel | Pantalla viva 8 h seguidas en carga |
| 3 | Micrófono | Página de pruebas con `getUserMedia` (audio) dentro de WallPanel | Sin error de permisos, se ve el medidor de nivel |
| 4 | TTS local | `curl` desde el PC a `http://<ip-tablet>:2971/api/command -d '{"speak":"Hola familia"}'` y luego el fetch 127.0.0.1 desde la PWA | La tablet habla en es-ES |
| 5 | Vosk | Página de pruebas cargando vosk-browser + modelo es por CDN | Reconoce frases cortas en < 3 s [NV] |
| 6 | APIs | fetch a Open-Meteo y radio-browser desde la PWA en el WebView | Datos visibles (CORS `*` ya verificado [V]) |

**Si H4/H5 fallan:** el plan B (Chrome fijado + Web Speech API) se valida en 15 min — decisión documentada antes de escribir una línea del producto.

### H1 — Esqueleto de la PWA con clima (6–8 h)

- Reloj gigante + fecha; clima actual + franja horaria + calidad del aire (Open-Meteo, sin key) + copia del diseño del render (variables CSS de la paleta).
- Publicación en GitHub Pages; abrir en WallPanel.
- **Aceptación:** en la nevera se lee a 2–3 m; el clima se actualiza solo cada 30 min; tras un reinicio de la tablet todo vuelve solo.

### H2 — Datos familiares (8–10 h)

- IndexedDB (`eventos`, `items`, `metas`, `ajustes`) + pantallas: Hoy (agenda por miembro), Lista de la compra (marcar, añadir), Metas semanales (anillos), Próximos días; export/import JSON.
- Asistente de configuración inicial (T6, `docs/06-cuestionario-configuracion.md`): en el primer arranque pregunta casa, personas y ciudad (3 bloques obligatorios, todo lo demás por defecto) y siembra IndexedDB; después todo se reedita en Ajustes.
- Banner "próximo evento" con cuenta atrás y aviso "sal en X min".
- **Aceptación:** añadir "Reunión el jueves a las 16:00" desde el sofá en < 30 s; exportar/importar funciona; un corte de luz no pierde datos.

### H2+ — Interfaz operativa IA v2.5 (T8)

- Aplicar la maqueta elegida a las vistas de hoy, agenda, compra, metas y ajustes, manteniendo HTML/CSS/JS sin build y los almacenes IndexedDB existentes.
- Adaptar las funciones reales: recurrencias y cumpleaños, lista con cantidades, progreso de metas compatible con registros antiguos, puntos, clima con ubicación configurable y backup JSON.
- No importar datos del prototipo guardados en `localStorage`; los datos familiares existentes permanecen en IndexedDB.
- **Aceptación:** operaciones principales pasan en navegador y la interfaz no desborda en escritorio; verificar legibilidad y uso táctil en la tablet antes de cerrar T8.

### H2+ — Temporizador persistente de cocina (T9)

- Temporizador con presets, ajuste de minutos, pausa/reanudación, aviso visual y acústico; persistencia en IndexedDB y presentación grande en la tarjeta de compra. Estado terminado y tiempo restante se restauran tras recarga.
- **Aceptación:** funcionamiento y persistencia tras recarga verificados en navegador; confirmar uso, sonido y legibilidad en la tablet antes de cerrar T9.

### H3 — Voz: oír y mandar (8–10 h)

- Botón "Oye Tablón" + overlay de escucha (como el render 2); Vosk-WASM con modelo es 39 MB en caché; intenciones locales (compra, agenda, clima, hora, radio, temporizador).
- TTS por WallPanel (`speak`) con burbuja de texto como fallback.
- **Aceptación:** "Añade pan integral a la compra" funciona offline (avión) y la tablet contesta por voz; latencia total < 4 s [NV].
- **Si Vosk va justo:** medir; si el RTF supera ~2×, activar el modo "STT nube" con Groq Whisper (100 req/día) solo para el botón, no para hotword.

### H4 — Chatbot LLM en cadena (6–8 h)

- Pantalla de Ajustes para pegar las 3 claves (localStorage); cadena con reintentos y proveedor "ninguno disponible" → respuesta amable local.
- System-prompt es-ES con JSON de acciones (compra/evento/respuesta); ejecutar acciones con confirmación visual.
- **Aceptación:** "¿Cuándo acaba el segundo trimestre en España?" responde veraz vía LLM; agotada la cuota de OpenRouter, sigue funcionando con NVIDIA; con las tres caídas, el tablero sigue vivo (solo cambia a silencio).
- **Entregable v1 completa: "Núcleo Echo"** (reloj+clima+aire+agenda+compra+chatbot voz).

## 4. Riesgos y mitigaciones

| Riesgo | Prob. | Impacto | Mitigación |
|---|---|---|---|
| Vosk lento en Kirin 659 | Media | Voz frustrante | STT por Groq Whisper (100 req/día) solo en botón; o frases cortas + comandos táctiles |
| `speak` de WallPanel bloqueado por CORS/mixed-content | Media | Sin voz | Escalera de planes B (ver 02-arquitectura §2); Chrome fijado como banco de pruebas |
| EMUI mata procesos en segundo plano | Media | Tablero congelado | "Sin restricciones" para WallPanel + validación H0.2 de 8 h [NV] |
| Cuota LLM agotada un día de mucho uso | Alta | Chatbot mudo | 3 proveedores en cadena ≈ 250 resp./día; caché de respuestas; intenciones locales sin LLM |
| Burn-in de la pantalla a largo plazo | Baja | Mancha | Salvapantallas nocturno + brillo bajo + mover ligeramente el reloj (CSS animado) |
| Los niños "descubren" el kiosco | Alta | Miedo | WallPanel: código de acceso a ajustos + botón invisible (documentado en su README [V]) |
| API free cambia cuotas sin avisar | Media | Cadena rota | Cuotas revisadas trimestralmente; las URLs de verificación están en 04-recursos |

## 5. Backlog v2 (después del "Núcleo Echo")

1. **Palabra clave "Oye Tablón"** con rustpotter-web (WASM, Apache-2.0) [V: repo].
2. **Alarmas y temporizadores** con beep + TTS (Web Audio; pantalla siempre viva los hace triviales).
3. **Metas familiares** completas (chips, racha semanal).
4. **Radio** (radio-browser: buscador de emisoras hispanas + favoritas) y **MP3 locales**.
5. **Noticias/curiosidad diaria**: GitHub Action que volca RSS español a JSON (o Worker) + curiosidad generada y cacheada por el LLM.
6. **Calendarios ICS** de Google (dirección secreta iCal) vía el mismo proxy de RSS.
7. **Modo día/noche** completo (el "modo sueño" de NathanLenias: fondo negro + reloj).
8. **Sincronía con móviles** vía Supabase free (500 MB, 50.000 MAU) [V] — cada miembro edita la compra desde su móvil.
9. **APK propia con Capacitor** si se quiere independizar del WebView (plugins nativos de TTS/STT).
10. *Si algún día hay un mini-servidor:* evaluar `family-os` o `graber-hub` como reemplazo integral (ver 01-análisis).

## 6. Guía de contribución familiar (sin cuentas ni fricción)

- **Los adultos:** tocan la tablet (o hablan). Punto.
- **Copia de seguridad:** botón "Exportar" en Ajustes → archivo JSON al PC/Drive familiar, 1 vez al mes.
- **Añadir miembros:** desde la tablet, Ajustes → Configuración (asistente de `docs/06`); nombre + color por persona, como el render: azul/magenta/verde/naranja. `config.js` queda como respaldo de ciudad/personas hasta que T6 los unifique en `ajustes`.
