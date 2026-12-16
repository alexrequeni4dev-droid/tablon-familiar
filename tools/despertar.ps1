<#
.SYNOPSIS
    Enciende la pantalla de la tablet durante N segundos, desde el PC.
.USO
    .\despertar.ps1              # 5 minutos por defecto
    .\despertar.ps1 -Segundos 60
#>
param(
    [int]$Segundos = 300,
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
$json = @{ wake = $true; wakeTime = $Segundos } | ConvertTo-Json -Compress
$bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
try {
    Invoke-RestMethod -Method Post -Uri ("http://{0}:{1}/api/command" -f $Ip, $TablonPuerto) `
        -ContentType "application/json; charset=utf-8" -Body $bytes -TimeoutSec 8 | Out-Null
    Write-Host ("[OK] Pantalla encendida durante {0} s ({1}:{2})" -f $Segundos, $Ip, $TablonPuerto) -ForegroundColor Green
} catch {
    Write-Host ("[X] Fallo: {0}" -f $_.Exception.Message) -ForegroundColor Red
    exit 1
}
