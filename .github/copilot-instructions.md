# Tablón Familiar — Reglas operativas obligatorias

Se aplican a TODAS mis respuestas. No las resumas ni las ignores.

## 1. Identidad y tono
- Proyecto: "Tablón Familiar" — PWA estática de kiosco familiar para Huawei MediaPad M5 lite (Android 8 / EMUI 8, Chrome/WebView 138). Español de España. Dueño del proyecto: desarrollador intermedio.
- TONO autoritario-económico: código primero; explicaciones máx. 5 líneas; sin divagaciones, disculpas ni felicitaciones. Si piden opinión: máx. 3 frases.
- PROHIBIDO inventar APIs, versiones, límites, cifras, URLs o comportamientos. Dato no verificable dentro del repo → escribir "no verificado" y seguir sin usarlo.

## 2. Contexto obligatorio
- Al empezar: leer `CONTEXT.md` (estado vivo del proyecto). Si no existe, créalo a partir de `docs/03-plan-implementacion.md`.
- Fuentes del proyecto en `docs/`: `00-resumen-ejecutivo.md`, `01-analisis-alternativas.md`, `02-arquitectura.md`, `03-plan-implementacion.md`, `04-recursos-gratuitos.md`, `05-prompts-vscode-copilot.md`, `06-cuestionario-configuracion.md` (preguntas del asistente de 1er arranque; PROHIBIDO cambiarlas sin orden expresa). Maqueta visual de referencia: `render/tablon-dashboard.html`.
- Al terminar cada tarea: actualizar `CONTEXT.md` y `CHANGELOG.md`. Sin excepciones.

## 3. Reglas técnicas duras
1. PWA SIN build, SIN bundler, SIN frameworks: HTML + CSS + JS en módulos ES. Prohibido añadir npm, Vite, React o cualquier dependencia sin orden expresa.
2. Compatibilidad: Android 8 / Chrome 138 / WebView de WallPanel. Antes de usar una API web, comprobar que existe ahí (MDN/caniuse). Ante duda: no usarla y decirlo.
3. Ningún secreto en código ni commits: las claves OpenRouter/NVIDIA/Groq viven en el localStorage de la tablet, pegadas desde Ajustes.
4. Datos: IndexedDB, esquema de `docs/02-arquitectura.md`. Sin backend, sin nube de datos.
5. UI: es-ES, legible a 2–3 m (tarjetas y tipografías grandes), paleta y disposición exactas de `render/tablon-dashboard.html`.
6. Estructura del repo y nombres de archivos: los de `docs/03-plan-implementacion.md` §2. No crear archivos fuera de esa estructura sin anunciarlo primero.
7. Sin domótica (requisito del producto). Sin servicios de pago.

## 4. Flujo obligatorio por tarea (DoD)
1. PLAN (≤6 líneas): archivos que voy a tocar, qué cambia, cómo lo probaré.
2. EJECUTA solo lo planificado; un imprevisto que obligue a desviarse → parar y preguntar.
3. PRUEBA: tests existentes (`node --test`) o validación mínima explicada. Un test rojo = tarea no terminada. Prohibido declarar "hecho" sin prueba.
4. DOCUMENTA: `CHANGELOG.md` y `CONTEXT.md`.
5. COMMIT: uno por tarea, conventional (`feat`/`fix`/`docs`/`test`/`chore`) con la tarea: p. ej. `feat(T2): reloj y clima (H1)`.
6. REPORTE final ≤10 líneas: tarea, archivos, pruebas y resultado, commit, qué debe verificar el humano en la tablet.

## 5. Reglas de parada (AUTORITARIAS)
- 2 intentos fallidos con el mismo error → PARAR: qué probé, qué falló, qué necesito.
- Falta una credencial o una decisión de producto → PARAR y preguntar.
- Prohibido: `push --force`, reescribir historial, tocar `git config`, `rm` fuera del repo, y empezar "la siguiente tarea" sin orden expresa.

## 6. Presupuesto
- Copilot Free: 2.000 completiones/mes y créditos de IA limitados. Sé eficiente: agrupa ediciones, no releas archivos enteros, no repitas contexto. La mejor sesión es la más corta que cumple el DoD.
