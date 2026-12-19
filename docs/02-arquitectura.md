# 02 · Arquitectura elegida

Arquitectura completa del "Tablón Familiar": componentes, flujo de voz, cadena LLM, modelo de datos, configuración de kiosco y de la tablet. Todo gratuito; nada se ejecuta en casa salvo la tablet.

> Convención: **[V]** = verificado el 16/12/2026 con fuente · **[NV]** = a validar en el dispositivo (Hito H0/H3).

---

## 1. Componentes y flujo general

```
┌─────────────────────────── TABLET (MediaPad M5 lite, Android 8) ─────────────────────────┐
│                                                                                          │
│  WallPanel (kiosco, Apache-2.0)                                                         │
│  ├─ Muestra la PWA "Tablón" (GitHub Pages, https)                                       │
│  ├─ TTS nativo: POST http://127.0.0.1:2971/api/command  {"speak": "..."}                │
│  ├─ Salvapantallas nocturno + despertar por movimiento (cámara frontal)                  │
│  └─ Brillo/volumen/URL recargable por REST                                               │
│                                                                                          │
│  PWA "Tablón" (HTML+JS sin build)                                                       │
│  ├─ Módulos: reloj · clima+aire (Open-Meteo) · agenda · lista compra · chatbot · radio  │
│  ├─ Datos: IndexedDB (eventos, items, metas, ajustes) + exportación/importación JSON     │
│  ├─ STT offline: vosk-browser (WASM, Web Worker) + modelo es 39 MB en caché              │
│  └─ Ajustes: claves de API guardadas SOLO en localStorage de la tablet (nunca en el repo)│
│                                                                                          │
└──────────────────────────────────┬──────────────────────────────────────────────────────┘
                                   │ HTTPS (solo APIs gratuitas, sin claves en el código)
              ┌────────────────────┴──────────────┬─────────────────────┐
              ▼                                 ▼                     ▼
   Open-Meteo (clima/aire, sin key)   radio-browser (radio, sin key)   LLM en cadena:
   api.open-meteo.com                 de1.api.radio-browser.info       OpenRouter :free
   CORS * [V]                         CORS * [V]                       → NVIDIA NIM
                                                                        → Groq (respaldo)
```

## 2. El kiosco: WallPanel

Por qué: es la pieza que convierte la tablet en un "aparato". Licencia **Apache-2.0** [V: LICENSE del repo], gratis, para Android 4.4+ (la M5 lite va sobrada) [V: README].

Funciones verificadas en su documentación y repo [V]:

- **App de inicio**: se puede fijar como launcher para que la tablet arranque siempre en el tablón.
- **TTS de Google por HTTP/MQTT**: `POST /api/command` con `{"speak": "..."}` habla con las voces del motor TTS de Android (español de España descargable gratis desde los ajustes de TTS de Android).
- **Salvapantallas** que se despierta con **detección de movimiento/cara** por la cámara frontal (ideal en cocina: se enciende al pasar).
- Control por REST: `brightness`, `wake`, `url`, `volume`, `reload`, `relaunch`, `clearCache`, `eval`, `camera`, `audio` (reproduce una URL de audio) [V: wallpanel.xyz/docs/remote-control/commands].
- Reporta sensores (batería, temperatura) por MQTT si algún día se quiere monitorizar.

**Configuración recomendada** (traducción de las claves):

| Ajuste de WallPanel | Valor | Motivo |
|---|---|---|
| Dashboard URL | `https://alexrequeni4dev-droid.github.io/tablon-familiar/` | La PWA publicada |
| Set as Home app (launcher) | Activado | Arranque directo tras reinicio |
| REST API (HTTP) | Activado, puerto 2971 | TTS y brillo desde la propia PWA |
| Salvapantallas | Activado: fotos o reloj, noche 23:00–06:30 | Anti burn-in y descanso de pantalla |
| Motion detection / face | Activado (cámara frontal) | Despertar al pasar por delante |
| Brillo diurno/nocturno | 60 % / 15 % vía REST o ajuste propio | Legible de día, discreto de noche |

**El punto técnico crítico (TTS):** la PWA viaja por HTTPS y el REST de WallPanel es HTTP local. Chromium bloquea "mixed content" http desde páginas https **excepto hacia el bucle local 127.0.0.1**, que se considera origen confiable [comportamiento estándar de Chromium; validar en H0]. Patrón a usar:

```js
// TTS vía WallPanel: petición "simple" (sin preflight) y opaca
async function hablar(texto) {
  try {
    await fetch('http://127.0.0.1:2971/api/command', {
      method: 'POST',
      mode: 'no-cors',                                  // respuesta opaca: da igual
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, // evita preflight CORS
      body: JSON.stringify({ speak: texto })
    });
  } catch { mostrarBurbuja(texto); }                    // plan B: burbuja de texto
}
```

**Escalera de planes B si `speak` no funcionara [NV]:** 1) comando `audio` con un WAV servido por un Cloudflare Worker gratuito (opcional, ver 04); 2) abrir la misma PWA en **Chrome fijado** (ahí `speechSynthesis` sí funciona [V]); 3) burbuja de texto sin voz (siempre disponible).

## 3. Voz: oír (STT) y entender

### 3.1 Activación por fases (decisión del debate)

- **v1 — botón grande**: círculo negro en el dock ("Oye Tablón"); al tocarlo se abre el overlay de escucha (como el segundo render). 100 % fiable, sin CPU extra.
- **v2 — palabra clave "Oye Tablón"**: detección offline con **rustpotter-web** (WASM, Apache-2.0, entrenable con muestras propias) [V: repo GiviMAD/rustpotter-wasm], corriendo en el mismo Web Worker de audio. Solo se activará si el H3 demuestra que el Kirin 659 lo tolera.

### 3.2 STT offline con vosk-browser

Pieza: **ccoreilly/vosk-browser** [V: repo; ojo, el autor es `ccoreilly`, no "ccassa"], Apache-2.0, disponible como npm (`vosk-browser@0.0.8`) **o por CDN** (`https://cdn.jsdelivr.net/npm/vosk-browser@0.0.5/dist/vosk.js`) [V: README].

- Modelo: **vosk-model-small-es-0.42, 39 MB, Apache-2.0** [V: alphacephei.com/vosk/models]. Se sirve junto a la PWA y se guarda en caché; pensado justo para Android/RPi.
- Patrón: `getUserMedia({audio: {channelCount:1, sampleRate:16000}})` → `Vosk.createModel('model-es.tar.gz')` → `KaldiRecognizer` en un **Web Worker** con resultados parciales y finales [V: README].
- Rendimiento esperable en Kirin 659: correcto pero no instantáneo [NV: medir en H3]. Fallback: **Groq Whisper API** (whisper-large-v3-turbo: 100 peticiones/día y 7.200 s de audio/día en free [V secundaria: klymentiev.com, actualizado 1-dic-2026; confirmar en consola]).

### 3.3 Entender: enrutador de intenciones + LLM

Dos caminos tras reconocer texto:

1. **Intenciones locales** (regex/slots, sin red ni cuota): compras ("añade/quita X de la compra"), agenda ("recuérdame X a las H"), clima, hora, temporizador, radio ("pon Radio 3"). Es el 80 % del uso diario y funciona sin LLM.
2. **Chatbot general** (consultas escolares, actualidad, "¿por qué...?" ): cadena LLM con un system-prompt que devuelve JSON acotado:

```json
{ "accion": "ninguna|comprar|evento|respuesta", "items": [], "respuesta": "texto breve en es-ES" }
```

## 4. Cadena LLM: OpenRouter → NVIDIA NIM → Groq

Cuotas verificadas hoy [V: docs oficiales y API en vivo]:

| Proveedor | Qué gratis | Límite diario | Notas |
|---|---|---|---|
| **OpenRouter** | Modelos `:free` (hoy: `z-ai/glm-5.3:free`, `nvidia/nemotron-3.5-super-vl:free`, `google/gemma-4-31b-it:free`, …) | **20 req/min y 50 req/día** con cuenta sin saldo; 1.000 req/día si alguna vez se cargan ≥ 10 $ de créditos | Ya no hay :free de Llama/Mistral/Qwen en el catálogo 2026 [V]. Subir 10 $ una vez (opcional) multiplica x20 el uso de modelos :free |
| **NVIDIA NIM** (build.nvidia.com) | Endpoints "Free Endpoint", OpenAI-compatible (`https://integrate.api.nvidia.com/v1`) | ~**40 req/min** por modelo, sin billing por token | Créditos iniciales caducan a los 30 días, pero los endpoints Free siguen [V: FAQ + foro NVIDIA] |
| **Groq** | Chat (`openai/gpt-oss-120b/20b`, `qwen3.8-27b`) y Whisper | **10 req/min y 100 req/día** por modelo desde 14-dic-2026 [V secundaria: klymentiev.com; la consola devuelve 403 desde esta red] | Llama ya no está en el free desde ago-2026 |

**Patrón de la cadena** (los tres hablan OpenAI-compatible → mismo `fetch`, cambia URL+clave+modelo):

```js
const PROVEEDORES = [
  { url: 'https://openrouter.ai/api/v1', clave: 'or',  modelo: 'z-ai/glm-5.3:free' },
  { url: 'https://integrate.api.nvidia.com/v1', clave: 'nv', modelo: 'nvidia/nemotron-3.5-lightning-30b-a3b' },
  { url: 'https://api.groq.com/openai/v1', clave: 'gq', modelo: 'openai/gpt-oss-20b' },
];
async function preguntarLLM(mensajes) {
  for (const p of PROVEEDORES) {
    const clave = ajustes.get(p.clave); if (!clave) continue;
    try {
      const r = await fetch(p.url + '/chat/completions', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + clave, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: p.modelo, messages: mensajes, temperature: 0.4 })
      });
      if (r.ok) return (await r.json()).choices[0].message.content;
    } catch { /* siguiente proveedor */ }
  }
  return null; // → mensaje amable local: "ahora no puedo consultar..."
}
```

**Seguridad de las claves [decisión de diseño]:** la PWA es pública en GitHub Pages, así que **las claves NO van en el código**: se pegan una vez en la pantalla de Ajustes de la tablet y viven en su `localStorage`. Si algún día se roba la tablet, se revocan desde el panel de cada proveedor (son gratis: riesgo ≈ 0). Para ocultarlas incluso de la tablet se puede montar un proxy en un **Cloudflare Worker** gratuito (100.000 req/día [V]) — opcional, no necesario para v1.

## 5. Clima, aire, radio y datos "sin clave"

- **Open-Meteo** (forecast + air-quality): sin API key para uso no comercial; CORS `access-control-allow-origin: *` **verificado en vivo en ambas APIs**; límites free: 600 req/min, 5.000/h, <10.000/día; licencia CC-BY 4.0 (atribución) [V: open-meteo.com/docs y /terms].
- **radio-browser**: API libre autoalojable; CORS `*` **verificado en vivo**; descubrir servidores por DNS `all.api.radio-browser.info` y usar el campo `uuid` de las emisoras (no fijar un solo servidor) [V: api.radio-browser.info]. Notas: cadenas hispanas disponibles ("Cadena 100", "Los 40"...); la reproducción de streams con `<audio>` no requiere CORS.
- **Actualidad/curiosidades (v2):** RSS español (RTVE y similares) necesita un proxy por CORS → opciones gratis: GitHub Action diario que commitea un JSON (flujo git puro) o un Worker; la "curiosidad diaria" puede generarla y cachearla el propio LLM.

## 6. Modelo de datos (IndexedDB)

| Store | Clave | Campos | Uso |
|---|---|---|---|
| `eventos` | id auto | `{titulo, fecha, hora, miembro, tipo, aviso}` | Agenda, recordatorios, "próximos días"; tipo = `cumple` (anual, desde personas) / `semanal` (fecha = L M X J V S D) / `puntual` |
| `items` | id | `{nombre, comprado, cantidad, categoria}` | Lista de la compra |
| `metas` | id | `{miembro, titulo, semana, hecha, puntos, objetivo?, progreso?, unidad?}` | Metas semanales; conserva los registros antiguos y admite objetivos numéricos |
| `ajustes` | clave | `{casa, personas[], clima{ciudad,lat,lon,dias}, timer, tareas[], premios[], puntos, voz, pantalla, clavesAPI, v1configurado}` | Configuración viva y estado persistido del temporizador |
| `canciones` | id | `{titulo, blob}` | MP3 locales (File API) |
| `memoria` | ts | `{rol, texto}` | Historial corto del chatbot |

- Las metas antiguas conservan `semana`, `hecha` y `puntos`; la interfaz las muestra como objetivo 1 con progreso derivado de `hecha`. Las nuevas guardan `objetivo`, `progreso` y `unidad`; los puntos se recalculan en la misma transacción de IndexedDB.
- El ajuste `timer` guarda duración, fin o tiempo restante, pausa y estado terminado para restaurar el temporizador tras una recarga.
- La interfaz operativa v2.5 usa exclusivamente los almacenes reales de IndexedDB. No importa ni usa el `localStorage` del prototipo visual.
- **Exportación/importación JSON** desde Ajustes (descarga de archivo / carga con `<input type=file>`): la "copia de seguridad" casera; se recomienda exportar mensualmente al PC.
- Escalada futura (no v1): replicar en **Supabase free** (500 MB BD, 50.000 MAU) para sincronizar con los móviles de la familia [V: supabase.com/pricing].

## 7. Configuración de la tablet (EMUI 8) para "siempre viva"

| Punto | Ajuste | Nota |
|---|---|---|
| Pantalla siempre encendida | Ajustes → Sistema/Desarrollador → **"No apagar la pantalla mientras se carga"** (Stay awake) | Requiere opciones de desarrollador activadas (7 toques en "Número de compilación") |
| Cerradura | Sin bloqueo de pantalla / PIN largo | Para tocar la tablet sin fricción |
| Optimización de batería | WallPanel → "Sin restricciones" / no optimizar | Evita que EMUI mate el kiosco [NV: nombres exactos en EMUI 8] |
| Brillo | Fijo (auto apagado) + nocturno por REST de WallPanel | |
| Batería | Si EMUI 8 ofrece "carga inteligente"/protección, activarla | 7.500 mAh siempre enchufada [NV] |
| Voz TTS de Android | Descargar/actualizar voz **español (España)** del motor Google TTS | La que usará `speak` de WallPanel |
| Chrome | Mantener instalado aunque congelado en v138 [V] | Es el plan B de voz (Web Speech API completa) |
| Almacenamiento | PWA + modelo Vosk ≈ 60 MB | Irrelevante en 64 GB |

## 8. Qué NO hay en la arquitectura (por decisión)

- **Domótica**: nada de Home Assistant, MQTT obligatorio ni dispositivos.
- **Servidores en casa**: ni PC 24/7, ni Raspberry, ni NAS. Todo estático + APIs gratuitas.
- **Pagos**: ni licencias (Fully PLUS 8,90 € queda documentado como alternativa), ni suscripciones (Claude Code de la guía josesoto se sustituye por Copilot Free).
- **Cuentas de la familia**: v1 no requiere que nadie cree cuenta en ningún servicio; solo el desarrollador crea las 3 claves gratuitas.
