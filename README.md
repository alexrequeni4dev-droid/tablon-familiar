# Tablón Familiar

PWA de kiosco familiar para una Huawei MediaPad M5 lite (Android 8 / EMUI 8) dentro de **WallPanel**: reloj, clima, agenda, lista de la compra, metas con puntos y asistente de voz en español de España. Sin build, sin frameworks, sin servidores en casa; datos en IndexedDB y servicios gratuitos en la nube (GitHub Pages, Open-Meteo, radio-browser, cadena de LLM con claves solo en la tablet).

Estado: **pre-H0** — documentación y plan cerrados; el código se construye con las tareas T0–T6 del plan (`docs/03-plan-implementacion.md`). Verificación previa a cualquier código: `docs/plan-de-pruebas-H0.md` (lo crea T0).

## Estructura

```
tablon-familiar/
├─ docs/       00–06: resumen, análisis, arquitectura, plan, recursos, kit de prompts, cuestionario
├─ render/     maqueta visual de referencia (2 png + html interactivo)
├─ tools/      scripts PowerShell para el PC de desarrollo (ver tools/README.md)
├─ .github/    constitución de Copilot (copilot-instructions.md) + prompts de tarea (T0–T6)
├─ CONTEXT.md / CHANGELOG.md    memoria entre sesiones del agente
├─ .gitignore
└─ css/ js/ voz/ assets/ models/   (vacías: las llena la tarea T1)
```

## Montaje (si aún no está montado)

**A. Sobre el clon ya existente** (recomendado):

```powershell
Expand-Archive "$env:USERPROFILE\Downloads\tablon-familiar-repo.zip" -DestinationPath <ruta-del-clon> -Force
git add .
git commit -m "chore: documentación, kit de prompts y herramientas"
git push -u origin main
```

**B. Desde cero**: extrae el zip, `git init`, `git branch -M main`, `git remote add origin https://github.com/alexrequeni4dev-droid/tablon-familiar.git`, commit y push (solo si el remoto está vacío; si ya tiene commits, usa la opción A).

## Herramientas del PC (`tools/`)

| Script | Qué hace |
|---|---|
| `estado.ps1` | Diagnóstico: ping a la tablet, puerto 2971, Pages y prueba de voz |
| `recargar.ps1` | Recarga la tablet (`reload`; `-Cache` limpia caché y relanza) |
| `hablar.ps1` | La tablet dice un texto (TTS) |
| `despertar.ps1` | Enciende la pantalla N segundos |
| `validar.ps1` / `validar.js` | Guardián pre-push: secretos, sintaxis ES, referencias HTML |
| `preparar-repo.ps1` | Crea la estructura y copia entregables (no necesario si usaste el zip) |

Copia `config.ejemplo.ps1` → `config.local.ps1` con la IP de la tablet (queda fuera de git).

## Flujo de trabajo con Copilot

1. Abre el repo en VS Code con sesión de GitHub iniciada.
2. Chat de Copilot en modo **Agente** → `/t0-pruebas`: genera la página y el plan de pruebas H0.
3. Después, `/maestro`: una tarea por sesión; tras cada una, verificar en la tablet y recargar:
   `curl -X POST http://<ip-tablet>:2971/api/command -H "Content-Type: application/json" -d '{"reload":true}'`
4. Reglas permanentes del agente: `.github/copilot-instructions.md` (tono autoritario, DoD, presupuesto Copilot Free).

## Documentación (`docs/`)

- `00-resumen-ejecutivo.md` — el proyecto en 2 minutos
- `01-analisis-alternativas.md` — por qué esta arquitectura y no otras
- `02-arquitectura.md` — componentes, voz, datos, kiosco
- `03-plan-implementacion.md` — hitos H0–H4 y estructura de código
- `04-recursos-gratuitos.md` — servicios gratuitos con límites verificados
- `05-prompts-vscode-copilot.md` — el kit de prompts explicado
- `06-cuestionario-configuracion.md` — las 21 preguntas del asistente de primer arranque

## Licencia

MIT (archivo `LICENSE` del repo; si no existe aún, créalo desde GitHub: *Add file → Create new file → plantilla MIT*).
