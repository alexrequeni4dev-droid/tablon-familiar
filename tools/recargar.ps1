<#
.SYNOPSIS
    Recarga el tablon en la tablet. Usalo tras cada git push.
.USO
    .\recargar.ps1            # recarga la pagina (reload)
    .\recargar.ps1 -Cache     # limpia cache y relanza WallPanel (tras cambiar JS o modelos)
#>
param(
    [switch]$Cache,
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
if ($Cache) {
    $comando = @{ clearCache = $true; relaunch = $true }
    $que = "clearCache + relaunch"
} else {
    $comando = @{ reload = $true }
    $que = "reload"
}

$json = $comando | ConvertTo-Json -Compress
$bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
try {
    Invoke-RestMethod -Method Post -Uri ("http://{0}:{1}/api/command" -f $Ip, $TablonPuerto) `
        -ContentType "application/json; charset=utf-8" -Body $bytes -TimeoutSec 8 | Out-Null
    Write-Host ("[OK] {0} enviado a {1}:{2}" -f $que, $Ip, $TablonPuerto) -ForegroundColor Green
} catch {
    Write-Host ("[X] Fallo: {0}" -f $_.Exception.Message) -ForegroundColor Red
    Write-Host "    Comprueba con .\estado.ps1: WallPanel abierto y API remota activada." -ForegroundColor Yellow
    exit 1
}
