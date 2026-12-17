# 05 · Kit de prompts para VS Code + Copilot

**Qué resuelve:** cómo delegar en GitHub Copilot Free (VS Code) la ejecución del proyecto "Tablón Familiar" — validación, despliegue y pruebas — con tono autoritario, sin agotar la cuota y sin perder el control de cambios. Es el complemento operativo de `03-plan-implementacion.md` (hitos H0–H4). Fecha: 16-12-2026; los datos citados están verificados hoy y marcados como [V].

---

## 1. Veredicto (mi opinión directa)

Ni un mega-prompt "todo-en-uno" ni prompts sueltos sin correa: lo que mejor rinde con Copilot Free es una **arquitectura de 3 capas + un maestro con puertas humanas**.

| Capa | Qué es | Dónde vive | Qué gestiona |
|---|---|---|---|
| 0 · Constitución | Reglas permanentes: tono autoritario, prohibiciones, DoD, presupuesto | `.github/copilot-instructions.md` | El comportamiento de CUALQUIER sesión, siempre |
| 1 · Tareas | Un prompt = una tarea = una sesión de agente, con criterio de aceptación | `.github/prompts/*.prompt.md` | Cada tarea del plan (T0–T6) |
| 2 · Determinista | CI de GitHub Actions (gratis, 0 créditos de Copilot) | `.github/workflows/deploy.yml` | Validar, probar y desplegar en cada push |

Y el "todo-en-uno" que pides existe, pero **acotado**: el **prompt maestro** da autonomía total *dentro de una tarea* y se detiene en una *puerta humana* entre tareas (verificas en la tablet a 2–3 m, respondes OK/fallo, y se lanza otra sesión).

### Por qué NO un todo-en-uno puro

1. **Cuota.** Copilot Free incluye 2.000 completiones/mes y una asignación mensual de créditos de IA para chat/agente cuya cifra no se publica [V: docs.github.com, 16-12-2026]. Una sesión de agente consume varios de esos créditos por cada iteración (lectura de archivos, ediciones, terminal); un bucle autónomo interminable puede quemar el mes en dos tardes. Una tarea por sesión = gasto medido y predecible.
2. **Alucinación y degradación de contexto.** Cuanto más larga la carrera autónoma, más contexto acumulado y más inventa el modelo (números de versión, APIs, límites). El antídoto son sesiones cortas con arranque frío: cada tarea empieza leyendo `CONTEXT.md` y termina actualizándolo. Autonomía sí; memoria arrastrada no.
3. **Gestión de cambios.** Un mega-agente produce commits monstruosos imposibles de revisar y revertir. Un commit conventional por tarea (`feat(T2): ...`) da auditabilidad, rollback trivial y un `CHANGELOG.md` que sirve de historial real — justo lo que pides.

### Por qué NO prompts sueltos sin constitución

Sin reglas permanentes, cada sesión re-decide tono, estructura y dependencias por su cuenta: inconsistencia y divagación garantizadas. La constitución (`copilot-instructions.md`) se inyecta automáticamente en cada chat del repo [V: code.visualstudio.com/docs/agent-customization/custom-instructions], así que el tono autoritario y el DoD están siempre activos sin repetirlos a mano.

## 2. Primera corrección de enfoque: la tablet no se "conecta" a VS Code

No hace falta ningún cable ni puente raro. El bucle de autogestión real es cerrado por **HTTP** — WallPanel expone una API REST en el puerto 2971 [V: wallpanel.xyz/docs/remote-control/commands]:

```
[VS Code en el PC]                [GitHub]                        [Tablet EMUI 8]
  Copilot agente  ── push ──►  Actions: validar + Pages: servir  ──►  WallPanel muestra la URL
       │                                                              (ya la tiene fijada)
       │
       └─ curl -X POST http://<ip-tablet>:2971/api/command ──► {"reload":true}  recarga
          (o {"clearCache":true,"relaunch":true} si cambió un recurso cacheado)

  TÚ: miras la tablet desde el sofá → respondes "OK" o el fallo → siguiente tarea
```

Comandos verificados útiles [V: wallpanel.xyz]:

| Comando REST | JSON | Para qué lo usas |
|---|---|---|
| Recargar | `{"reload":true}` | Ver el cambio tras un push (uso diario) |
| Relanzar | `{"relaunch":true}` | Kiosco atascado o recurso cacheado |
| Limpiar caché | `{"clearCache":true, "relaunch":true}` | Tras cambiar JS/modelos cacheados |
| Hablar (TTS) | `{"speak":"La cena está lista"}` | Avisos desde el PC o desde la propia PWA |
| Despertar pantalla | `{"wake":true, "wakeTime":180}` | Que se encienda al pasar por delante |
| Brillo / volumen | `{"brightness":80}` / `{"volume":50}` | Modo noche desde el PC |

Nota: no existe comando REST de captura de pantalla [V: misma documentación]; la verificación visual es humana (que para eso el tablón se mira a 2–3 m). ADB por USB queda como opción de depuración profunda, no necesaria para este flujo.

## 3. Qué significa "compilar, instalar y probar" en ESTE proyecto

La arquitectura ya elegida (02) es **PWA sin build**: no hay nada que compilar. Traducción de tus tres verbos:

| Tu verbo | Realidad aquí | Quién lo hace |
|---|---|---|
| Compilar | Validar: lint de HTML/JS + tests unitarios en cada push | GitHub Actions (determinista, gratis) |
| Instalar | `git push` → Pages publica; `curl {"reload":true}` → tablet actualizada | Actions + tú (1 comando) |
| Probar | `node --test` (lógica: intenciones, parseo, caché) + smoke visual en la tablet (H0 y puertas humanas) | Actions + tú |

Principio rector: **la determinística va a Actions (cero cuota de Copilot, cero alucinación); la inteligente va a Copilot (tareas de código acotadas)**. Nada de pedirle al LLM que "vigile" el pipeline: el pipeline se vigila solo.

## 4. Arquitectura del kit

```
REPO tablon-familiar/
├─ .github/
│  ├─ copilot-instructions.md     ← CAPA 0: constitución autoritaria (auto-inyectada en cada chat)
│  ├─ prompts/
│  │  ├─ maestro.prompt.md        ← bucle autónomo con puerta humana (el "todo-en-uno" sano)
│  │  ├─ t0-pruebas … t6-configuracion  ← una tarea del plan (T0→H0 … T6→H2+)
│  │  └─ plantilla-tarea.prompt.md ← para tareas futuras (v2 backlog)
│  └─ workflows/deploy.yml        ← CAPA 2: CI (la crea la tarea T1)
├─ CONTEXT.md                    ← memoria entre sesiones (el agente lo lee/actualiza SIEMPRE)
├─ CHANGELOG.md                  ← una entrada por tarea
└─ docs/                         ← 00…06 + render/ (copiar de esta entrega)
```

Cómo se invoca cada prompt: en el chat de VS Code, `/maestro`, `/t2-clima`, etc.; o abriendo el `.prompt.md` y pulsando el botón de ejecución [V: code.visualstudio.com/docs/agent-customization/prompt-files]. Los archivos de prompt en VS Code corren en sesiones "local harness" que Microsoft ha anunciado retirar hacia feb-2027 a favor de skills [V: misma doc]: **el kit es a prueba de eso** — cada prompt es texto plano autocontenido, se pega tal cual en el chat de agente y funciona igual.

## 5. Montaje en VS Code (15 minutos)

1. Crea el repo `tablon-familiar` en GitHub (público → Pages gratis) y clónalo en el PC.
2. Copia a `docs/` los siete `.md` (00–06) y la carpeta `render/` de esta entrega.
3. Copia el contenido de `vscode-kit/` a la raíz del repo: `.github/copilot-instructions.md`, `.github/prompts/*.prompt.md`, `CONTEXT.md`, `CHANGELOG.md`.
4. Abre el repo en VS Code con sesión GitHub iniciada (Copilot Free ya incluye modo agente [V: github.com/features/copilot/plans]).
5. En el chat de Copilot, elige **Agente** (Ask/Agent), modelo el que toque (los incluidos en Free valen).
6. Haz commit del kit y luego escribe `/t0-pruebas`: la primera tarea.
7. Tras cada tarea: `curl -X POST http://<ip-tablet>:2971/api/command -H "Content-Type: application/json" -d '{"reload":true}'` y verifica en la tablet.
8. El presupuesto de la sesión se ve en VS Code (icono junto al chat) y en `github.com/settings/copilot`.

## 6. Los textos listos para copiar

### 6.1 · Capa 0 — Constitución (`.github/copilot-instructions.md`)

```markdown
# Tablón Familiar — Reglas operativas obligatorias

Se aplican a TODAS mis respuestas. No las resumas ni las ignores.

## 1. Identidad y tono
- Proyecto: "Tablón Familiar" — PWA estática de kiosco familiar para Huawei MediaPad M5
  lite (Android 8 / EMUI 8, Chrome/WebView 138). Español de España. Dueño: desarrollador
  intermedio.
- TONO autoritario-económico: código primero; explicaciones máx. 5 líneas; sin
  divagaciones, disculpas ni felicitaciones. Si piden opinión: máx. 3 frases.
- PROHIBIDO inventar APIs, versiones, límites, cifras, URLs o comportamientos. Dato no
  verificable dentro del repo → escribir "no verificado" y seguir sin usarlo.

## 2. Contexto obligatorio
- Al empezar: leer CONTEXT.md (estado vivo del proyecto). Si no existe, créalo a partir
  de docs/03-plan-implementacion.md.
- Fuentes del proyecto en docs/: 00-resumen-ejecutivo.md, 01-analisis-alternativas.md,
  02-arquitectura.md, 03-plan-implementacion.md, 04-recursos-gratuitos.md,
  06-cuestionario-configuracion.md (preguntas del asistente de 1er arranque; prohibido
  cambiarlas sin orden expresa). Maqueta
  visual de referencia: render/tablon-dashboard.html.
- Al terminar cada tarea: actualizar CONTEXT.md y CHANGELOG.md. Sin excepciones.

## 3. Reglas técnicas duras
1. PWA SIN build, SIN bundler, SIN frameworks: HTML + CSS + JS en módulos ES. Prohibido
   añadir npm, Vite, React o cualquier dependencia sin orden expresa.
2. Compatibilidad: Android 8 / Chrome 138 / WebView de WallPanel. Antes de usar una API
   web, comprobar que existe ahí (MDN/caniuse). Ante duda: no usarla y decirlo.
3. Ningún secreto en código ni commits: las claves OpenRouter/NVIDIA/Groq viven en el
   localStorage de la tablet, pegadas desde Ajustes.
4. Datos: IndexedDB, esquema de docs/02-arquitectura.md. Sin backend, sin nube de datos.
5. UI: es-ES, legible a 2–3 m (tarjetas y tipografías grandes), paleta y disposición
   exactas de render/tablon-dashboard.html.
6. Estructura del repo y nombres: los de docs/03-plan-implementacion.md §2. No crear
   archivos fuera de esa estructura sin anunciarlo primero.
7. Sin domótica (requisito del producto). Sin servicios de pago.

## 4. Flujo obligatorio por tarea (DoD)
1. PLAN (≤6 líneas): archivos que voy a tocar, qué cambia, cómo lo probaré.
2. EJECUTA solo lo planificado; un imprevisto que obligue a desviarse → parar y preguntar.
3. PRUEBA: tests existentes (node --test) o validación mínima explicada. Un test rojo =
   tarea no terminada. Prohibido declarar "hecho" sin prueba.
4. DOCUMENTA: CHANGELOG.md y CONTEXT.md.
5. COMMIT: uno por tarea, conventional (feat/fix/docs/test/chore) con la tarea:
   p. ej. `feat(T2): reloj y clima (H1)`.
6. REPORTE final ≤10 líneas: tarea, archivos, pruebas y resultado, commit, qué debe
   verificar el humano en la tablet.

## 5. Reglas de parada (AUTORITARIAS)
- 2 intentos fallidos con el mismo error → PARAR: qué probé, qué falló, qué necesito.
- Falta credencial o decisión de producto → PARAR y preguntar.
- Prohibido: push --force, reescribir historial, tocar git config, rm fuera del repo,
  y empezar "la siguiente tarea" sin orden expresa.

## 6. Presupuesto
- Copilot Free: 2.000 completiones/mes y créditos de IA limitados. Sé eficiente: agrupa
  ediciones, no releas archivos enteros, no repitas contexto. La mejor sesión es la más
  corta que cumple el DoD.
```

### 6.2 · El maestro (`.github/prompts/maestro.prompt.md`) — el "todo-en-uno" con puertas

```markdown
---
name: maestro
agent: agent
description: Ejecuta UNA tarea pendiente del plan con DoD completo y para a verificación humana
---
Ejecuta UNA iteración del bucle de autogestión del Tablón Familiar. Las reglas de
.github/copilot-instructions.md te obligan.
1. Lee CONTEXT.md y toma la primera tarea PENDIENTE. Si no hay: PARAR y decirlo.
2. Ejecútala completa según su hito en docs/03-plan-implementacion.md (plan → código →
   pruebas → docs → commit).
3. Marca en CONTEXT.md: estado = EN VERIFICACIÓN HUMANA.
4. Reporte final ≤10 líneas, acabando con el comando de recarga de la tablet:
   curl -X POST http://IP_TABLET:2971/api/command -H "Content-Type: application/json" -d '{"reload":true}'
5. PARAR. Prohibido empezar otra tarea en esta sesión: la autonomía termina en la puerta
   de la tarea; la siguiente se ejecuta en una sesión nueva (contexto limpio).
Si el humano responde "OK": CONTEXT.md → HECHA (con fecha) y terminar. Si responde con un
fallo: corregir con el mismo DoD y volver a parar.
```

### 6.3 · Tareas T0–T6 (una por tarea)

Cada una es un `.prompt.md` corto en `.github/prompts/`; el texto completo está en `vscode-kit/` de esta entrega. Resumen:

| Prompt | Hito | Tarea | Aceptación |
|---|---|---|---|
| `/t0-pruebas` | H0 | `test-h0.html` (micrófono, Vosk CDN, TTS REST, Open-Meteo/radio-browser) + `docs/plan-de-pruebas-H0.md` con las 6 pruebas | Página funciona por http sin errores; lista para las pruebas manuales de H0 |
| `/t1-repo` | H1 (½) | Esqueleto exacto de §2 de 03 + CI `deploy.yml` (validar y desplegar Pages) | Actions verde y Pages sirve el marco |
| `/t2-clima` | H1 | Reloj gigante + clima Open-Meteo + calidad del aire, refresco 30 min con caché | Legible a 2–3 m; sobrevive a recarga |
| `/t3-datos` | H2 | IndexedDB + pantallas Hoy/Compra/Metas/Próximos + export/import JSON | Alta "Reunión jueves 16:00" en <30 s; sin pérdida de datos |
| `/fix-ui-render` | T3.5 · H2+ | Refresco visual de fidelidad al render base; alcance en `docs/nota-render-fidelidad.md` | Mantiene los IDs y flujos existentes; acepta según la nota |
| `/t4-voz` | H3 | Vosk-WASM en Worker + intenciones regex + overlay + TTS WallPanel con burbuja de respaldo | "Añade pan integral a la compra" funciona en modo avión |
| `/t5-chatbot` | H4 | Cadena OpenRouter→NVIDIA→Groq + Ajustes para pegar claves + acciones con confirmación | Cadena con conmutación; tablero vivo aunque los 3 caigan → v1 "Núcleo Echo" |
| `/t6-configuracion` | H2+ | Asistente de 1er arranque según `docs/06` (casa, personas, ciudad obligatorios; tareas/puntos/premios/agenda/compra/voz/pantalla opcionales) + Ajustes editables | Primer arranque lanza el asistente; saltar los opcionales deja el tablón funcional con defectos |
| `/docs-wallpanel-fuentes` | docs | Fuente oficial de WallPanel, espejo de respaldo, plan B y orden de T3.5 | Fuentes contrastadas y estado documentado |

### 6.4 · Plantilla para tareas futuras (`.github/prompts/plantilla-tarea.prompt.md`)

```markdown
---
name: tarea
agent: agent
description: Plantilla parametrizable para cualquier tarea futura
---
Tarea {ID}: {DESCRIPCION}. Criterios: {DOC/SECCIÓN}.
1. Plan (≤6 líneas, archivos exactos).
2. Ejecutar bajo copilot-instructions.md; desviación = parar y preguntar.
3. Prueba mínima definida y ejecutada; rojo = no terminado.
4. CHANGELOG.md + CONTEXT.md + commit `tipo({ID}): resumen`.
5. Reporte ≤10 líneas acabando con el comando de recarga de la tablet.
Prohibido empezar otra tarea en esta sesión.
```

## 7. Presupuesto Copilot Free y disciplina

Hechos [V, 16-12-2026]: 2.000 completiones/mes; chat y modo agente incluidos con asignación mensual de créditos de IA cuya cifra no se publica — se consulta real en `github.com/settings/copilot`. Prácticas que la estiran:

- **Completiones en línea = baratas**: el editor autocompletando apenas gasta; reserva los créditos para las sesiones de agente (las tareas).
- **Cadencia viable**: 2–3 sesiones de tarea por semana cubren el plan de 30–38 h en 2–3 semanas (03 §0) sin apurar la cuota; la lógica corta escríbela a mano y delega lo repetitivo y los tests (03 §1).
- **La constitución corta el gasto tonto**: parar tras 2 fallos evita bucles de crédito infinitos; una tarea que no cabe en una sesión se divide en dos tareas en CONTEXT.md.
- **Los prompts funcionan = activos reutilizables**: guardados en `.github/prompts/`, son la "biblioteca propia" que ya recomendaba 03 §1 (`docs/prompts.md`), con ventaja: versionados en git.

## 8. Riesgos del enfoque y mitigaciones

| Riesgo | Mitigación ya incorporada |
|---|---|
| El agente se desvía o inventa | Constitución (prohibiciones + DoD + "no verificado") + sesiones cortas + puerta humana |
| Cuota agotada a mitad de mes | Tareas pequeñas, cadencia 2–3/semana, determinística en Actions (0 créditos) |
| Cambio de plataforma de prompts (retiro feb-2027) | Cada prompt es texto autocontenido: se pega en el chat y funciona igual |
| Actions con versiones caducadas | T1 exige buscar las versiones vigentes de las actions oficiales antes de fijarlas |

## 9. Checklist de adopción (10 min)

1. Repo público `tablon-familiar` + clonar en VS Code.
2. Copiar `docs/` (00–06) y `render/` de esta entrega.
3. Copiar `vscode-kit/` a la raíz (`.github/copilot-instructions.md`, `.github/prompts/`, `CONTEXT.md`, `CHANGELOG.md`).
4. Commit inicial: `chore: kit de prompts y documentación`.
5. Chat de Copilot en modo Agente → `/t0-pruebas`.
6. Seguir el bucle del maestro: una tarea → push → `curl {"reload":true}` → verificar en la tablet → OK.
7. Cada lunes: mirar consumo en `github.com/settings/copilot`; ajustar cadencia.
8. Al terminar H4: v1 "Núcleo Echo" completa — el backlog v2 (03 §5) se planifica con `plantilla-tarea`.

## 10. Ficheros de esta entrega

| Fichero | Destino en tu repo | Qué es |
|---|---|---|
| `05-prompts-vscode-copilot.md` | `docs/` | Este documento |
| `vscode-kit/.github/copilot-instructions.md` | `.github/` | Constitución autoritaria (capa 0) |
| `vscode-kit/.github/prompts/maestro.prompt.md` | `.github/prompts/` | Bucle autónomo con puerta humana |
| `vscode-kit/.github/prompts/t0-pruebas.prompt.md` … `t6-configuracion.prompt.md` | `.github/prompts/` | Las 7 tareas del plan |
| `vscode-kit/.github/prompts/plantilla-tarea.prompt.md` | `.github/prompts/` | Plantilla para tareas nuevas |
| `vscode-kit/CONTEXT.md` | raíz | Memoria viva entre sesiones (inicial, lista) |
| `vscode-kit/CHANGELOG.md` | raíz | Historial de tareas (inicial, lista) |

---

**Siguiente paso:** cuando aceptes este kit, móntalo (15 min) y lanza `/t0-pruebas`; con H0 superado en la tablet, el bucle maestro lleva el proyecto hasta el "Núcleo Echo" sin que escribas más que decisiones.
