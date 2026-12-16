<#
.SYNOPSIS
    Validacion pre-push del Tablon: secretos, config local fuera de git,
    sintaxis JS (modulos ES) y referencias rotas de index.html.
    Sale con codigo 1 si algo falla (apto para CI o un hook pre-push).
.USO
    .\validar.ps1
#>
$raiz = Split-Path -Parent $PSScriptRoot
Set-Location $raiz
$falla = $false

Write-Host ""
Write-Host "=== Validar: Tablon Familiar ===" -ForegroundColor Cyan

# 1) Valores con formato de credencial en el arbol de trabajo.
$patrones = @(
    'sk-or-v1-[A-Za-z0-9_-]+',
    'nvapi-[A-Za-z0-9_-]+',
    'gsk_[A-Za-z0-9_-]+',
    'AIza[A-Za-z0-9_-]+',
    'ghp_[A-Za-z0-9_]+',
    'xoxb-[A-Za-z0-9-]+',
    'Bearer\s+[A-Za-z0-9._~+/-]+=*'
)
$hallados = Get-ChildItem -Path $raiz -Recurse -File -Force |
    Where-Object { $_.FullName -notmatch '\\\.git\\|node_modules|\\models\\' } |
    Where-Object { $_.Extension -in ".md",".js",".html",".css",".ps1",".json",".yml",".yaml",".txt" } |
    Select-String -Pattern $patrones
if ($hallados -and $hallados.Count -gt 0) {
    Write-Host "[X] Posibles secretos encontrados:" -ForegroundColor Red
    $hallados | ForEach-Object { Write-Host ("    {0}:{1}: {2}" -f $_.Path, $_.LineNumber, $_.Line.Trim()) -ForegroundColor Red }
    $falla = $true
} else {
    Write-Host "[OK] Sin secretos en el arbol de trabajo" -ForegroundColor Green
}

# 2) Ficheros personales prohibidos en git
foreach ($p in @("config.js","tools/config.local.ps1")) {
    $t = @(git ls-files -- $p)
    if ($t.Count -gt 0) {
        Write-Host "[X] '$p' esta en git (datos personales). Ejecuta: git rm --cached `"$p`"" -ForegroundColor Red
        $falla = $true
    } else {
        Write-Host "[OK] '$p' fuera de git" -ForegroundColor Green
    }
}

# 3) Documentos de contexto presentes (el agente los necesita)
if (Test-Path "$raiz\docs\03-plan-implementacion.md") {
    Write-Host "[OK] Documentacion del proyecto en docs/" -ForegroundColor Green
} else {
    Write-Host "[!] Falta docs/03-plan-implementacion.md: el agente lo necesita (preparar-repo.ps1 -Origen ...)" -ForegroundColor Yellow
}

# 4) Sintaxis JS + referencias HTML (requiere Node; opcional, ver 03 §1)
$node = Get-Command node -ErrorAction SilentlyContinue
if ($node) {
    node "$raiz\tools\validar.js"
    if ($LASTEXITCODE -ne 0) { $falla = $true }
} else {
    Write-Host "[!] Node no instalado: se omite el chequeo de sintaxis JS (opcional)" -ForegroundColor Yellow
}

# 5) Resumen
Write-Host ""
if ($falla) {
    Write-Host "[X] Corrige lo anterior antes de pushear." -ForegroundColor Red
    exit 1
}
Write-Host "[OK] Listo para push. Despues: .\recargar.ps1 y verifica la tablet." -ForegroundColor Green
exit 0
