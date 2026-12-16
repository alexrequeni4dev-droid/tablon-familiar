<#
.SYNOPSIS
    Prepara la estructura de carpetas del repo Tablon Familiar y, si le indicas la
    carpeta con los entregables descargados (docs, render, tools, vscode-kit),
    copia cada cosa a su sitio. No toca nada que ya exista (salvo -Sobrescribir).
.USO
    .\preparar-repo.ps1                                                  # solo estructura + guia
    .\preparar-repo.ps1 -Origen "$env:USERPROFILE\Downloads\tablon-familiar"
    .\preparar-repo.ps1 -Origen <ruta> -Sobrescribir                     # reemplaza lo existente
#>
param(
    [string]$Origen,
    [switch]$Sobrescribir
)

$ErrorActionPreference = "Stop"
$raiz = Split-Path -Parent $PSScriptRoot   # el repo (tools/ cuelga de la raiz)

Write-Host ""
Write-Host "=== Preparar repo: Tablon Familiar ===" -ForegroundColor Cyan

# 0) Contexto git
$esRepo = Test-Path (Join-Path $raiz ".git")
if (-not $esRepo) {
    Write-Host "[!] Esta carpeta no es un repo git. Antes de pushear:" -ForegroundColor Yellow
    Write-Host "    git init ; git branch -M main ; git remote add origin https://github.com/alexrequeni4dev-droid/tablon-familiar.git"
}

# 1) Carpetas del proyecto (03 §2 + ampliacion tools/)
$carpetas = @("docs","render","tools","css","js\voz","assets","models",".github\prompts",".github\workflows")
foreach ($c in $carpetas) {
    $ruta = Join-Path $raiz $c
    if (-not (Test-Path $ruta)) { New-Item -ItemType Directory -Path $ruta -Force | Out-Null }
}
Write-Host "[OK] Estructura de carpetas creada/verificada (docs, render, tools, css, js, assets, models, .github)" -ForegroundColor Green

# 2) Copia de entregables (si hay -Origen)
function Copiar-Seguro {
    param([string]$De, [string]$A, [switch]$Carpeta)
    if (-not (Test-Path $De)) {
        Write-Host "[!] No encontrado (se omite): $De" -ForegroundColor Yellow
        return
    }
    if ((Test-Path $A) -and (-not $Sobrescribir)) {
        Write-Host "[=] Ya existe (se conserva): $A  (usa -Sobrescribir para reemplazar)" -ForegroundColor Cyan
        return
    }
    if ($Carpeta) { Copy-Item -Path $De -Destination $A -Recurse -Force }
    else { Copy-Item -Path $De -Destination $A -Force }
    Write-Host "[OK] Colocado: $A" -ForegroundColor Green
}

if ($Origen) {
    if (-not (Test-Path $Origen)) {
        Write-Host "[X] La ruta -Origen no existe: $Origen" -ForegroundColor Red
        exit 1
    }
    Write-Host ""
    Write-Host "Copiando entregables desde: $Origen" -ForegroundColor Cyan
    Copiar-Seguro "$Origen\0*-*.md"                 "$raiz\docs\"                      # 00..05
    Copiar-Seguro "$Origen\render"                  "$raiz\render"      -Carpeta
    Copiar-Seguro "$Origen\tools"                   "$raiz\tools"       -Carpeta
    Copiar-Seguro "$Origen\vscode-kit\.github"      "$raiz\.github"     -Carpeta
    Copiar-Seguro "$Origen\vscode-kit\CONTEXT.md"   "$raiz\CONTEXT.md"
    Copiar-Seguro "$Origen\vscode-kit\CHANGELOG.md" "$raiz\CHANGELOG.md"
    Copiar-Seguro "$Origen\vscode-kit\.gitignore"   "$raiz\.gitignore"
} else {
    Write-Host ""
    Write-Host "[!] Sin -Origen: solo se ha creado la estructura. Vuelve a ejecutar con:" -ForegroundColor Yellow
    Write-Host "    .\preparar-repo.ps1 -Origen <carpeta-con-los-entregables-descargados>"
}

# 3) Guia de siguientes comandos
Write-Host ""
Write-Host "Siguientes pasos (copia y pega):" -ForegroundColor Cyan
Write-Host "  git add -A"
Write-Host "  git commit -m `"chore: documentacion, kit de prompts y herramientas`""
Write-Host "  git push -u origin main"
Write-Host ""
Write-Host "Despues de cada push de codigo: .\validar.ps1 -> push -> .\recargar.ps1" -ForegroundColor Cyan
Write-Host ""
