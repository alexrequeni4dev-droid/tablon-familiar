# Herramientas Windows para el Tablón Familiar

Utilidades de PC que cubren **todo el proceso**: preparar la estructura del repo, validar antes de pushear y hablar con la **API REST de WallPanel** (puerto 2971) para recargar, despertar y hacer hablar a la tablet.

**Qué NO son:** no forman parte de la PWA ni se publican en Pages; son herramientas del PC (Windows 11). Añaden la carpeta `tools/` a la estructura del plan (03 §2) — desviación documentada a propósito.

## Requisitos

- Windows 11 con PowerShell 5.1 (incluido de serie; también funciona en PowerShell 7). **Nada que instalar.**
- **Node.js opcional** (ver 03 §1): sin él, `validar.ps1` sigue funcionando (secretos, config y docs) y solo se salta el chequeo de sintaxis JS.
- WallPanel en la tablet con **API remota (REST) activada** en sus ajustes (puerto 2971).
- La tablet accesible desde el PC en la misma red. Recomendado: **reservar su IP en el router** (DHCP estático) para que no cambie nunca.

## Puesta a punto (una vez, 2 minutos)

1. Copia `config.ejemplo.ps1` → `config.local.ps1` y pon la IP real de tu tablet y tu URL de Pages. (`config.local.ps1` está en `.gitignore`: nunca sube al repo.)
2. Habilita la ejecución de scripts locales (una sola vez, en PowerShell):
   ```powershell
   Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
   ```

## El flujo completo (de cero a la tablet)

```powershell
# 1) Una sola vez, dentro del repo clonado: estructura + colocación de entregables
.\tools\preparar-repo.ps1 -Origen "$env:USERPROFILE\Downloads\tablon-familiar"

# 2) El ciclo de cada tarea (tras tocar código):
.\tools\validar.ps1        # secretos + config + sintaxis JS + referencias HTML
git add -A ; git commit -m "feat(T2): ..." ; git push
.\tools\recargar.ps1       # la tablet se actualiza -> verificas a 2-3 m
```

## Los 6 scripts

| Script | Qué hace | Ejemplo |
|---|---|---|
| `preparar-repo.ps1` | Crea la estructura de carpetas (03 §2) y coloca cada entregable en su sitio (docs, render, tools, vscode-kit → raíz y .github). No sobrescribe salvo `-Sobrescribir`; al acabar imprime los comandos git exactos | `.\preparar-repo.ps1 -Origen C:\Descargas\tablon-familiar` |
| `validar.ps1` | Guardián pre-push: detecta valores con formato de credencial (no menciones de prefijos), verifica `config.js`/`config.local.ps1` fuera de git y comprueba docs, sintaxis JS y referencias HTML (delega en `validar.js` si hay Node). Sale con código 1 si algo falla | `.\validar.ps1` |
| `validar.js` | Motor sin dependencias de `validar.ps1`: valida cada `.js` como módulo ES (copia temporal a `.mjs` + `node --check`, sin ejecutar nada) y detecta referencias rotas de `index.html` | `node tools\validar.js` |
| `estado.ps1` | Ping + puerto REST + URL de Pages (+ prueba de voz con `-Voz`) | `.\estado.ps1 -Voz` |
| `recargar.ps1` | Recarga el tablón tras un `git push`; con `-Cache` limpia caché y relanza WallPanel | `.\recargar.ps1 -Cache` |
| `hablar.ps1` | La tablet habla el texto que le pases (TTS de Android) — valida la prueba H0.4 desde el PC | `.\hablar.ps1 "La cena está lista"` |
| `despertar.ps1` | Enciende la pantalla N segundos | `.\despertar.ps1 -Segundos 60` |

Todos los `.ps1` aceptan `-Ip 192.168.x.x` por si necesitas otra tablet u otra red puntualmente; sin ese parámetro leen `config.local.ps1` y, si no existe, la variable de entorno `TABLON_IP`.

## Integración con el kit de Copilot

- `validar.ps1` puede engancharse como **pre-push hook** o añadirse al workflow de CI de la tarea T1 (`node tools/validar.js` es multiplataforma): mismo guardián en PC y en la nube.
- `preparar-repo.ps1` ejecuta el paso 3 del checklist de adopción de 05-prompts §9 (montaje de 15 min) sin equivocarte de carpeta.
- Si el agente de Copilot necesitara estos chequeos, el prompt de tarea debe decirle: "ejecuta `node tools/validar.js` y corrige hasta exit 0" — funciona igual en Windows y en el runner de Actions (Linux).

## Problemas frecuentes

| Síntoma | Causa habitual | Solución |
|---|---|---|
| `[X] ... no responde al ping` | Tablet dormida apagando el WiFi (EMUI agresivo) o IP cambiada | Batería "sin restricciones" para WallPanel + Stay awake (02-arquitectura §tabla EMUI); IP fija en el router |
| `[X] Puerto REST cerrado` | API remota desactivada en WallPanel, o WallPanel no está abierto | Ajustes de WallPanel → API remota ON; verificar kiosco activo |
| `Pages aún no responde` | La tarea T1 (CI + Pages) todavía no se ha ejecutado | Normal al principio; se resolverá con T1 |
| `[!] Falta la IP` | No existe `config.local.ps1` | Copiar desde `config.ejemplo.ps1` |
| `[X] 'config.js' está en git` | Se subió por error un fichero personal | `git rm --cached config.js` (el `.gitignore` ya lo evita) |
| `Scripts deshabilitados...` | ExecutionPolicy restringida | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
