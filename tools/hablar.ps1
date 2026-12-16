<#
.SYNOPSIS
    Hace hablar a la tablet (TTS de Android a traves de WallPanel).
.USO
    .\hablar.ps1 "La cena esta lista en 10 minutos"
    .\hablar.ps1 "Hola familia" -Ip 192.168.1.50
#>
param(
    [Parameter(Mandatory = $true, Position = 0)]
    [string]$Texto,
    [string]$Ip
)

# --- Configuración (config.local.ps1 > variable de entorno > error) ---
$conf = Join-Path $PSScriptRoot "config.local.ps1"
if (Test-Path $conf) { . $conf }
if (-not $Ip) { $Ip = $TablonTabletIp }
if (-not $Ip) { $Ip = $env:TABLON_IP }
if (-not $Ip) {
    Write-Host "[!] Falta la IP de la tablet: copia config.ejemplo.ps1 a config.local.ps1 (o usa -Ip)" -ForegroundColor Yellow
    exit 1
}
if (-not $TablonPuerto) { $TablonPuerto = 2971 }

# --- Envío ---
$json = @{ speak = $Texto } | ConvertTo-Json -Compress
$bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
try {
    Invoke-RestMethod -Method Post -Uri ("http://{0}:{1}/api/command" -f $Ip, $TablonPuerto) `
        -ContentType "application/json; charset=utf-8" -Body $bytes -TimeoutSec 8 | Out-Null
    Write-Host ("[OK] Enviado a {0}:{1} -> speak: {2}" -f $Ip, $TablonPuerto, $Texto) -ForegroundColor Green
} catch {
    Write-Host ("[X] Fallo: {0}" -f $_.Exception.Message) -ForegroundColor Red
    Write-Host "    Comprueba con .\estado.ps1: WallPanel abierto y API remota activada." -ForegroundColor Yellow
    exit 1
}
