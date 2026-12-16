# 06 · Cuestionario de configuración inicial

**Qué resuelve:** la lista exacta de preguntas que hace la tablet la primera vez que arranca el Tablón (asistente de primer arranque, tarea T6) y que puedes reeditar después en **Ajustes → Configuración**. Con esto la PWA habla el idioma de TU familia desde el minuto uno: nombres, colores, cumpleaños, tareas, puntos, premios, ciudad, voz y ritmo del día. Fecha: 16-12-2026.

---

## 1. Principios del asistente (7 reglas no negociables)

1. **Mínimo obligatorio: 3 bloques** — casa, personas y ciudad. Todo lo demás tiene un defecto razonable y un botón "Saltar": el asistente completo son 2–3 minutos, lo obligatorio ≈ 1 minuto por persona.
2. **Todo editable después.** Las mismas pantallas se reutilizan en Ajustes → Configuración; nunca hay que "borrar y empezar de cero" salvo que quieras hacerlo.
3. **Táctil, no teclado.** Chips, selectores y sliders siempre que se pueda; el teclado solo para nombres y para buscar la ciudad.
4. **Legible a 2–3 m** (constitución §3.5): botones grandes, texto grande, paleta exacta del render.
5. **Ninguna clave se pregunta aquí.** Las API keys se pegan en Ajustes (T5) o llegan importadas en el JSON de copia; el asistente jamás muestra un campo de secreto.
6. **Validación inmediata y en es-ES concreto** ("El cumpleaños no puede ser una fecha futura"), no mensajes genéricos.
7. **Recap antes de guardar.** Se muestra todo lo respondido, bloque a bloque, con botón "Cambiar" en cada uno; guardar = escribir en IndexedDB en una sola operación.

## 2. Mapa de bloques

| Bloque | Contenido | ¿Obligatorio? | Preguntas |
|---|---|---|---|
| **B0 · La casa** | Nombre de la casa | Sí | 1 |
| **B1 · Personas** | Quién vive en casa (repetible) | Sí (1–8 personas) | 6 por persona |
| **B2 · Clima** | Ciudad y días de previsión | Sí (ciudad) | 2 |
| **B3 · Tareas y puntos** | Tareas habituales, premios, reinicio | No (si hay niños con puntos) | 3 |
| **B4 · Agenda** | Eventos semanales y puntuales | No | 2 |
| **B5 · Compra** | Arrancar con básicos o vacía | No | 1 |
| **B6 · Voz** | Nombre del asistente, saludo, volumen | No | 3 |
| **B7 · Pantalla** | Modo noche, formato 24 h | No | 2 |
| **B8 · Cerebro** | Activar respuestas con IA | No | 1 |
| **B9 · Resumen** | Recapitulación y guardar | Siempre | — |

Total: **21 preguntas en 9 bloques**. B3 solo aparece si en B1 marcaste a algún niño con puntos; B8 se muestra completo tras la tarea T5 (antes aparece atenuado con la nota "disponible cuando actives las claves").

## 3. Las preguntas, bloque a bloque

Columnas: tipo de control, valor por defecto, validación y destino exacto en IndexedDB (ver §4).

### B0 · La casa

| # | Pregunta | Tipo | Defecto | Validación | Destino |
|---|---|---|---|---|---|
| B0.1 | ¿Cómo se llama vuestra casa? | Texto corto | "Nuestra casa" | Máx. 30 caracteres | `ajustes.casa.nombre` |

Sale en el saludo de voz ("Buenos días, Casa Requeni"), en el título del tablón y en el system-prompt del chatbot.

### B1 · Personas (repetir por persona, entre 1 y 8)

| # | Pregunta | Tipo | Defecto | Validación | Destino |
|---|---|---|---|---|---|
| B1.1 | Nombre de pila | Texto | — | Requerido, máx. 15 | `personas[].nombre` |
| B1.2 | ¿Adulto o niño? | 2 botones grandes | — | Requerido | `personas[].tipo` (`"adulto"` \| `"nino"`, sin tilde por convención de claves) |
| B1.3 | Cumpleaños (AAAA-MM-DD) | 3 selectores: día / mes / año | — | Fecha real y no futura | `personas[].cumple` |
| B1.4 | Color de tu tarjeta | 6 chips de color | Siguiente libre de la lista | Único por persona (bloqueo) | `personas[].color` |
| B1.5 | ¿Cómo debe llamarte el asistente? | Texto | = nombre | Máx. 20 | `personas[].apodo` |
| B1.6 | ¿Cuenta puntos? (solo niños) | Interruptor | Sí | — | `personas[].puntos` |

- Colores ofertados, en este orden: azul `#3B82F6`, magenta `#D6246E`, verde `#16A34A`, naranja `#EA580C` (los 4 del render) + cian `#0891B2` y morado `#7C3AED` (prolongación de paleta para más de 4 personas).
- El cumpleaños **genera solo** el evento anual tipo "cumple" y los avisos "Cumple de Leo en 5 días" (§4). No se vuelve a preguntar en la agenda.
- Validación del bloque: aviso (no bloqueo) si no hay ningún adulto; bloqueo si dos personas eligen el mismo color.

### B2 · Clima

| # | Pregunta | Tipo | Defecto | Validación | Destino |
|---|---|---|---|---|---|
| B2.1 | ¿De qué ciudad quieres el tiempo? | Buscador con autocompletado | — | Debe resolver en el geocoder; si hay ambigüedad, lista top-5 para elegir | `ajustes.clima.{ciudad, lat, lon}` |
| B2.2 | ¿Cuántos días de previsión? | 3 botones: 1 / 2 / 7 | 2 (hoy + mañana) | — | `ajustes.clima.dias` |

El buscador usa el geocoding de Open-Meteo con `language=es`, sin API key y con CORS abierto [V: open-meteo.com/en/docs/geocoding-api]. **Se guardan coordenadas, no el texto de la ciudad**, para que la llamada al forecast nunca falle por nombres ambiguos (hay muchas "Villa…" en España).

### B3 · Tareas y puntos (opcional; visible si hay niños con puntos)

| # | Pregunta | Tipo | Defecto | Validación | Destino |
|---|---|---|---|---|---|
| B3.1 | Tareas habituales | Repetible con **chips rápidas** + "Otra…" | — | Nombre requerido; puntos entero 0–10 | `ajustes.tareas[]` |
| B3.2 | Premios (catálogo) | Repetible: nombre + coste | — | Coste entero 1–500 | `ajustes.premios[]` |
| B3.3 | ¿Cuándo se reinician los puntos? | 3 botones: domingo noche / día 1 de mes / nunca | Domingo noche | — | `ajustes.puntos.reinicio` |

- Cada tarea pregunta: **quién** (multi de niños), **días** (L M X J V S D), **momento** (mañana / tarde / noche) y **puntos**.
- Chips rápidas predefinidas (un toque = añadida): "Hacer la cama ·1", "Poner/quitar la mesa ·1", "Recoger juguetes ·1", "Deberes ·2", "Sacar la basura ·1", "Ropa al cesto ·1".
- Premios sugeridos (borrables): "30 min extra de dibujos ·5", "Helado el domingo ·10", "Elegir la peli del viernes ·15".
- El reinicio semanal evita negociaciones infinitas: cada domingo por la noche la liga vuelve a 0 (el histórico de metas completadas se conserva).
- El botón "+1 puntual" para premiar algo fuera de lista ya existe en la pantalla Metas (H2); no es una pregunta del asistente.

### B4 · Agenda (opcional)

| # | Pregunta | Tipo | Defecto | Validación | Destino |
|---|---|---|---|---|---|
| B4.1 | Eventos fijos de la semana | Repetible: título + día(s) + hora + miembro | — | Título y hora requeridos | `eventos` tipo `"semanal"` |
| B4.2 | Fechas puntuales próximas | Repetible: título + fecha + hora opcional + miembro | — | Fecha no pasada | `eventos` tipo `"puntual"` |

Ejemplos de ayuda en pantalla: "Natación, martes 17:00 (Leo)", "Examen de mates, 2027-01-20". El miembro "toda la casa" es una opción válida. Los cumpleaños NO se preguntan aquí (salen de B1.3). El banner "próximo evento" con cuenta atrás y el aviso "sal en X min" (H2) usan estos eventos tal cual.

### B5 · Lista de la compra (opcional)

| # | Pregunta | Tipo | Defecto | Validación | Destino |
|---|---|---|---|---|---|
| B5.1 | ¿Empezamos con básicos o vacía? | 2 botones | Vacía | — | `items` |

Si eliges "básicos" se siembran: pan, leche, huevos, fruta, papel higiénico (categoría "super", desmarcables). Nada más: la lista vive de la voz y del tacto, no del asistente.

### B6 · Voz (opcional)

| # | Pregunta | Tipo | Defecto | Validación | Destino |
|---|---|---|---|---|---|
| B6.1 | ¿Cómo se llama el asistente? | Texto | "Tablón" | Máx. 15 | `ajustes.voz.nombre` |
| B6.2 | Frase de bienvenida al arrancar | Texto | "Buenos días, {casa}. Hoy {fecha}, {clima}." | Máx. 120; admite {casa} {fecha} {clima} | `ajustes.voz.saludo` |
| B6.3 | Volumen de la voz | Slider 0–100 con botón "Probar" | 50 | — | `ajustes.voz.volumen` |

El volumen se aplica con el comando REST de WallPanel `{"volume":N}` y el botón "Probar" lo dice al momento [V: wallpanel.xyz/docs/remote-control/commands]. El nombre del asistente se usa en las frases del TTS y en el system-prompt del chatbot.

### B7 · Pantalla (opcional)

| # | Pregunta | Tipo | Defecto | Validación | Destino |
|---|---|---|---|---|---|
| B7.1 | Modo noche (bajar brillo) de X a Y | 2 selectores de hora | 22:30 – 07:30 | Fin distinto de inicio | `ajustes.pantalla.noche.{ini, fin}` |
| B7.2 | ¿Hora en formato 24 h? | Interruptor | Sí | — | `ajustes.pantalla.hora24` |

En v1 el modo noche baja el brillo vía `{"brightness":N}` y activa una clase CSS oscura del reloj (lo que ya hace `js/kiosco.js` desde T2); el tema oscuro completo es backlog v2 (03 §5, #7).

### B8 · Cerebro (opcional; pleno tras T5)

| # | Pregunta | Tipo | Defecto | Validación | Destino |
|---|---|---|---|---|---|
| B8.1 | ¿Activar respuestas con IA además de los comandos fijos? | Interruptor | Sí (queda inactivo si no hay clave) | — | `ajustes.voz.llm` |

Nota fija en pantalla (no editable): *"Las claves se pegan en Ajustes, o llegan al importar la copia JSON desde el PC. Nunca se teclean aquí."* Con los tres proveedores caídos o sin claves, el tablón sigue vivo y solo cambia a silencio (decisión ya cerrada en H4).

### B9 · Resumen y guardar (siempre)

Recapitulación en tarjetas (casa · personas · clima · tareas y puntos · agenda · compra · voz · pantalla · cerebro) con botón "Cambiar" por bloque y un único botón **Guardar** que escribe todo en IndexedDB y marca `ajustes.v1configurado = true`. Tras guardar: el tablón arranca ya configurado y aparece el consejo "Exporta una copia desde el PC cada mes" (03 §6).

## 4. Dónde se guarda cada cosa

Esquema de `ajustes` (clave-valor) — el asistente es el dueño de estas claves; el resto de la app solo las lee:

| Clave | Forma | La llena | Se usa en |
|---|---|---|---|
| `casa` | `{nombre}` | B0.1 | Saludo TTS, título |
| `personas` | `[{id, nombre, tipo, cumple, color, apodo, puntos}]` | B1 | Agenda Hoy, anillos, saludos, chatbot |
| `clima` | `{ciudad, lat, lon, dias}` | B2 | `js/clima.js` (T2 pasa a leer de aquí en T6) |
| `tareas` | `[{id, nombre, miembros[], dias[], momento, puntos}]` | B3.1 | Siembra `metas` al completar |
| `premios` | `[{id, nombre, coste}]` | B3.2 | Canje de puntos en Metas |
| `puntos` | `{reinicio, saldo: {idPersona: entero}}` | B3.3 + vivo | Anillos y canjes |
| `voz` | `{nombre, saludo, volumen, llm}` | B6, B8 | TTS, system-prompt |
| `pantalla` | `{noche: {ini, fin}, hora24}` | B7 | `js/kiosco.js` |
| `v1configurado` | `true` tras B9 | B9 | ¿Lanzar asistente? |

Semillas y convenciones (escriben en los almacenes que ya define 02 §datos):

- **`eventos`** `{titulo, fecha, hora, miembro, tipo, aviso}` con tres `tipo`:
  - `"cumple"` — anual, generado automáticamente desde `personas[].cumple` (no se pregunta dos veces);
  - `"semanal"` — B4.1; en `fecha` se guarda el código de día (`L M X J V S D`);
  - `"puntual"` — B4.2; `fecha` completa AAAA-MM-DD. El miembro `"casa"` = evento familiar.
- **`metas`** — cada vez que se marca una tarea hecha se escribe `{miembro, titulo, semana: "AAAA-Wnn", hecha: true, puntos}`; el campo `puntos` se añade al esquema de 02 para que los anillos cuenten puntos de la semana y el saldo de `ajustes.puntos.saldo` se actualice con la misma escritura.
- **`items`** — `{nombre, comprado: false, cantidad: "1", categoria: "super"}`.
- Convenciones de valores: días `L M X J V S D`; momento `manana | tarde | noche` (sin tilde, claves ASCII); semana en formato ISO `AAAA-Wnn`; reinicio `domingo | mensual | nunca`.

**Migración que hace T6:** hasta ahora `js/clima.js` leía ciudad y coordenadas de `config.js` (T2) y los miembros se editaban a mano (03 §6). Con el asistente, la única fuente de verdad es `ajustes`; `config.js` queda como respaldo opcional.

## 5. Ejemplo rellenado (familia del render)

Fechas, premios y ciudad son **de ejemplo: cámbialos por los tuyos** (Zaragoza es solo una ciudad demo; las coordenadas las calcula el geocoder). Los cuatro colores son exactamente los del render de referencia.

```json
{
  "casa": { "nombre": "Casa Requeni" },
  "personas": [
    { "id": "p1", "nombre": "Papá", "tipo": "adulto", "cumple": "1980-04-12", "color": "#3B82F6", "apodo": "Papá", "puntos": false },
    { "id": "p2", "nombre": "Mamá", "tipo": "adulto", "cumple": "1982-09-03", "color": "#D6246E", "apodo": "Mamá", "puntos": false },
    { "id": "p3", "nombre": "Leo",  "tipo": "nino",   "cumple": "2017-02-20", "color": "#16A34A", "apodo": "Leo",  "puntos": true },
    { "id": "p4", "nombre": "Ada",  "tipo": "nino",   "cumple": "2019-11-08", "color": "#EA580C", "apodo": "Ada",  "puntos": true }
  ],
  "clima":   { "ciudad": "Zaragoza", "lat": 41.65, "lon": -0.88, "dias": 2 },
  "tareas": [
    { "id": "t1", "nombre": "Hacer la cama",    "miembros": ["p3", "p4"], "dias": ["L","M","X","J","V","S","D"], "momento": "manana", "puntos": 1 },
    { "id": "t2", "nombre": "Poner la mesa",    "miembros": ["p3", "p4"], "dias": ["L","M","X","J","V","S","D"], "momento": "tarde",  "puntos": 1 },
    { "id": "t3", "nombre": "Recoger juguetes", "miembros": ["p4"],       "dias": ["L","M","X","J","V","S","D"], "momento": "noche",  "puntos": 1 },
    { "id": "t4", "nombre": "Deberes",          "miembros": ["p3"],       "dias": ["L","M","X","J"],             "momento": "tarde",  "puntos": 2 }
  ],
  "premios": [
    { "id": "r1", "nombre": "30 min extra de dibujos",    "coste": 5 },
    { "id": "r2", "nombre": "Helado el domingo",          "coste": 10 },
    { "id": "r3", "nombre": "Elegir la peli del viernes", "coste": 15 }
  ],
  "puntos":   { "reinicio": "domingo", "saldo": { "p3": 0, "p4": 0 } },
  "voz":      { "nombre": "Tablón", "saludo": "Buenos días, {casa}. Hoy {fecha}, {clima}.", "volumen": 50, "llm": true },
  "pantalla": { "noche": { "ini": "22:30", "fin": "07:30" }, "hora24": true },
  "v1configurado": true,

  "eventos_semilla": [
    { "titulo": "Natación",      "fecha": "X",          "hora": "17:00", "miembro": "p3",   "tipo": "semanal", "aviso": 30 },
    { "titulo": "Música",        "fecha": "J",          "hora": "18:30", "miembro": "p4",   "tipo": "semanal", "aviso": 30 },
    { "titulo": "Viaje a Ávila", "fecha": "2027-01-10", "hora": "09:00", "miembro": "casa", "tipo": "puntual", "aviso": 60 }
  ],
  "items_semilla": [
    { "nombre": "Pan",   "comprado": false, "cantidad": "1", "categoria": "super" },
    { "nombre": "Leche", "comprado": false, "cantidad": "2", "categoria": "super" }
  ]
}
```

Los cuatro cumpleaños se convierten en eventos tipo `"cumple"` automáticamente; por eso no aparecen en `eventos_semilla`. "Viaje a Ávila" con miembro `"casa"` sale para toda la familia.

## 6. Lo que NO se pregunta en v1 (y por qué)

Descartar preguntas es parte del diseño: cada una de estas tiene razón explícita para esperar.

| Pregunta descartada | Por qué no entra | Cuándo entrará |
|---|---|---|
| PIN parental / bloqueo de ajustes | WallPanel ya trae código de acceso a ajustes y botón invisible [V: su README, citado en 03 §4] — no es cosa de la PWA | Ya está; nada que hacer |
| Radios favoritas | La radio es backlog v2 (03 §5 #4); pregunta sin pantalla que la use | Con la pantalla de radio (v2) |
| Calendario de Google (ICS) | Necesita proxy y decidir la dirección secreta iCal; backlog #6 | v2 |
| Vacaciones escolares | No hay fuente gratuita estable verificada hoy; prohibido inventar [constitución §1] | Con la acción diaria de noticias (backlog #5) |
| Fotos de fondo / salvapantallas propio | WallPanel ya gestiona salvapantallas y despertar por movimiento [V] | Si acaso, v2 |
| Tema día/noche completo | Backlog #7; en v1 el modo noche solo baja el brillo | v2 |
| Recordatorios hablados por hora ("sal en X min" por voz) | Necesita planificador de voz; en v1 el aviso es visual (banner) | Con alarmas (backlog #2) |
| Sincronizar con los móviles | Supabase es backlog #8; v1 es local + export JSON | v2 |
| Palabra clave "Oye Tablón" | Backlog #1; en v1 la voz se activa por el botón del dock | v2 |
| Idioma de la app | Fijo es-ES por constitución §3.5 | Nunca (decisión cerrada) |
| Mascotas, contactos de emergencia, notas libres | No hay tarjeta que los muestre; una pregunta sin UI es deuda técnica | Si aparece la tarjeta en un diseño futuro |

## 7. Reglas de UX para el asistente (las cumple T6)

- Barra de progreso: "Paso 1 de 3" contando solo los obligatorios; los opcionales van en UNA pantalla "Extras" con secciones plegables (Tareas · Agenda · Compra · Voz · Pantalla · Cerebro).
- Botones ≥ 56 px de alto, texto ≥ 24 px; nada de teclado salvo B0.1, B1.1, B1.5, B6.1–B6.2 y el buscador de ciudad.
- Fechas con 3 selectores (día / mes / año), nunca `input` de teclado; años de 1926 al actual.
- Chips en retícula de 2 columnas; al seleccionar una persona se rellena su color — la familia se reconoce por color, no por texto.
- "Saltar" visible en todos los bloques opcionales; prohibido en los obligatorios.
- Cada bloque muestra una previsualización mínima: en B0, "Así dirá buenos días: «Buenos días, Casa Requeni»"; en B1.4, la tarjeta del niño con su color.
- Errores concretos y es-ES: "El cumpleaños no puede ser una fecha futura", "Ese color ya lo usa Leo", "No encuentro esa ciudad: elige una de la lista".
- Primer arranque (sin `v1configurado`) = asistente; después, Ajustes → Configuración = las mismas pantallas sin recap.
- Un solo archivo nuevo, `js/configuracion.js`, ya anunciado en 03 §2; nada de build ni frameworks (constitución §3.1–3.2).

## 8. Cómo usarlo hoy mismo (sin esperar a T6)

- **Camino A — ahora mismo, conmigo:** responde aquí en el chat las 21 preguntas (o di qué cambiarías sobre el ejemplo de §5: nombres, cumpleaños reales, ciudad, tareas y premios). Te devuelvo el JSON final listo para **importar desde Ajustes en cuanto T3 exista** — el tablón arranca configurado antes de que se construya el asistente.
- **Camino B — cuando T6 esté hecho:** tocando la tablet, 2–3 minutos guiados (§7).
- En ambos casos la copia de seguridad es la misma: exportar JSON desde Ajustes y guardarlo en el PC (03 §6).

---

**Siguiente paso del documento:** contesta el cuestionario (camino A) o lanza `/t6-configuracion` tras T3 y responde el asistente en la tablet (camino B).
