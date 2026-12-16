<#
.SYNOPSIS
    Diagnostico rapido del Tablon: tablet, puerto REST de WallPanel, Pages y voz.
.USO
    .\estado.ps1
    .\estado.ps1 -Voz        # ademas envia una frase de prueba por TTS
    .\estado.ps1 -Ip 192.168.1.77
#>
param(
    [switch]$Voz,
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

Write-Host ""
Write-Host "=== Estado del Tablon Familiar ===" -ForegroundColor Cyan
Write-Host ("Tablet objetivo: http://{0}:{1}" -f $Ip, $TablonPuerto)
Write-Host ""

# 1) Responde la tablet al ping
$ping = New-Object System.Net.NetworkInformation.Ping
try { $r = $ping.Send($Ip, 2000) } catch { $r = $null }
if ($r -and $r.Status -eq "Success") {
    Write-Host ("[OK] Ping a {0} ({1} ms)" -f $Ip, [math]::Round($r.RoundtripTime)) -ForegroundColor Green
} else {
    Write-Host "[X] La tablet no responde al ping. Encendida y en tu WiFi?" -ForegroundColor Red
    Write-Host "    Si la IP cambia sola, reserva una IP estatica en el router (DHCP)." -ForegroundColor Yellow
}

# 2) Puerto REST de WallPanel
$tcp = Test-NetConnection -ComputerName $Ip -Port $TablonPuerto -WarningAction SilentlyContinue
if ($tcp.TcpTestSucceeded) {
    Write-Host ("[OK] Puerto REST {0} abierto (API remota de WallPanel activada)" -f $TablonPuerto) -ForegroundColor Green
} else {
    Write-Host ("[X] Puerto REST {0} cerrado. En WallPanel: Ajustes -> API remota activada." -f $TablonPuerto) -ForegroundColor Red
}

# 3) URL de Pages
if ($TablonPagesUrl) {
    try {
        $resp = Invoke-WebRequest -Uri $TablonPagesUrl -Method Head -UseBasicParsing -TimeoutSec 10
        Write-Host ("[OK] Pages responde {0}: {1}" -f $resp.StatusCode, $TablonPagesUrl) -ForegroundColor Green
    } catch {
        Write-Host ("[!] Pages aun no responde ({0})" -f $_.Exception.Message) -ForegroundColor Yellow
        Write-Host "    Normal si la tarea T1 (CI + Pages) todavia no se ha ejecutado." -ForegroundColor Yellow
    }
} else {
    Write-Host "[!] Sin URL de Pages en config.local.ps1 (campo TablonPagesUrl)" -ForegroundColor Yellow
}

# 4) Prueba de voz (opcional)
if ($Voz) {
    $json = @{ speak = "Prueba de voz del tablon familiar. Todo funciona." } | ConvertTo-Json -Compress
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
    try {
        Invoke-RestMethod -Method Post -Uri ("http://{0}:{1}/api/command" -f $Ip, $TablonPuerto) `
            -ContentType "application/json; charset=utf-8" -Body $bytes -TimeoutSec 8 | Out-Null
        Write-Host "[OK] Frase de prueba enviada: deberias oir la tablet ahora" -ForegroundColor Green
    } catch {
        Write-Host ("[X] No se pudo hablar: {0}" -f $_.Exception.Message) -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "Resumen: tres [OK] verdes = bucle push -> Pages -> tablet listo." -ForegroundColor Cyan
Write-Host ""
