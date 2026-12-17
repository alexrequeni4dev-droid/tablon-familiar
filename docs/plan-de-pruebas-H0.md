# Plan de pruebas H0 — Huawei MediaPad M5 lite

**Objetivo:** validar kiosco, pantalla, micrófono, voz y conexiones antes de iniciar el código de producto. No guardar claves ni datos personales en esta página.

## Preparación

- Publica `test-h0.html` en una URL HTTPS accesible desde la tablet. `getUserMedia()` requiere un contexto seguro: HTTPS o `localhost` en el mismo dispositivo. Una URL `http://<IP-del-PC>` no sirve para probar el micrófono desde la tablet.
- Para TTS, si abres la página HTTPS en la tablet deja el host `127.0.0.1`; si la abres en el PC mediante `http://localhost`, introduce la IP local de la tablet.
- En WallPanel, activa su API REST (puerto 2971) y concede el permiso de micrófono a la app. Mantén la tablet conectada a corriente durante la prueba de pantalla.
- Registra fecha, resultado y notas por prueba. «Pendiente» no equivale a aprobado.

## Pruebas

| # | Prueba | Cómo | Aprobado si | Fecha | Resultado | Notas |
|---|---|---|---|---|---|---|
| 1 | Kiosco y arranque | Configura WallPanel con la URL del tablón, establécelo como inicio y reinicia la tablet. | Tras reiniciar, WallPanel vuelve a abrir la URL configurada. | — | Pendiente | Sin resultado comunicado. |
| 2 | Pantalla y reposo | Activa «Stay awake» en opciones de desarrollador y configura el salvapantallas de WallPanel. Déjala conectada a corriente 8 h. | La pantalla permanece activa y el salvapantallas funciona sin cerrar WallPanel. | — | Pendiente | Sin resultado comunicado. |
| 3 | Micrófono | Abre `test-h0.html` por HTTPS en WallPanel, concede permiso y pulsa «Probar micrófono». Habla y observa el medidor. | No hay error de permiso y el medidor responde a la voz; al parar, el micrófono queda cerrado. | 2026-12-17 | Fallo en WallPanel | En el re-test WallPanel devuelve `NotAllowed: Permission denied` tanto en «Probar micrófono» como al iniciar Vosk. Firefox sí obtiene micrófono en la misma tablet; revisar permisos Android de la app y permiso del origen dentro de WallPanel. |
| 4 | TTS de WallPanel | Desde el PC, prueba `tools/hablar.ps1 "Hola familia"` o la orden REST equivalente. Después abre la página de pruebas en WallPanel, usa `127.0.0.1` y pulsa «Enviar». | La tablet pronuncia «Hola familia» en es-ES en ambas pruebas. La página solo informa que envió la petición; la confirmación es auditiva. | 2026-12-17 | Aprobado | Reconfirmado por el usuario: «Hola familia» se oye desde WallPanel y Firefox. |
| 5 | Vosk en español | En la página, carga el modelo y luego empieza el reconocimiento. Di una frase corta y apunta el texto y el tiempo mostrado. | La frase se transcribe. Objetivo preliminar: primer resultado < 3 s; registra el tiempo real, no lo marques aprobado si supera el objetivo. | 2026-12-17 | Fallo en Firefox | El modelo 0.3 carga y Firefox obtiene micrófono; hay búferes y nivel de entrada, pero no parciales ni texto pese al fix publicado de `sampleRate`. En WallPanel la prueba queda bloqueada por `NotAllowed`. `test-h0.html` ahora muestra errores del worker; repetir en Firefox y registrar el mensaje. El modelo no es el objetivo 0.42. |
| 6 | APIs externas | Pulsa «Probar APIs» en la página, con conexión a Internet. | Aparecen una temperatura actual de Open-Meteo y el nombre de una emisora de radio-browser, sin error de red/CORS. | 2026-12-17 | Fallo (radio-browser) | El usuario observa `NetworkError`. La comprobación desde el PC devolvió HTTP 503 `no available server` desde `de1` y la lista de servidores; no había cabecera CORS en el 503, lo que explica el error genérico de `fetch`. Open-Meteo no se reportó fallando en este re-test. |

## Notas de interpretación

- `getUserMedia()` y `AudioContext` están disponibles en navegadores modernos, pero el permiso real de micrófono de WallPanel debe validarse en la tablet. Comprueba también `window.isSecureContext` en la página.
- La respuesta TTS usa `no-cors`; el navegador no puede confirmar el estado HTTP ni que WallPanel haya hablado. Solo cuenta como aprobado si se oye la voz.
- El modelo oficial español 0.42 de la lista de Vosk se distribuye como ZIP; `vosk-browser` requiere un modelo empaquetado como `tar.gz`. La prueba incluida usa un archivo español `.tar.gz` verificable del demo oficial y no sustituye una prueba posterior del 0.42.
- Si falla el TTS desde el PC o la PWA, registra si funcionó la orden directa desde el PC y si falló solo la petición desde el navegador. No cambies la arquitectura ni el modelo objetivo sin anotar la decisión.
