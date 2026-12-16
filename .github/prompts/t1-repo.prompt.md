---
name: t1-repo
agent: agent
description: T1 — esqueleto del repo exacto del plan + CI de Actions con despliegue en Pages
---

Tarea T1 — `docs/03-plan-implementacion.md` §2 (estructura) y arranque de H1.

1. Crea el esqueleto EXACTO de §2: `index.html` (marco vacío "Tablón Familiar"), `config.ejemplo.js` (miembros Papá/Mamá/Leo/Ada con los colores del render, ciudad y coordenadas — la copia a `config.js` está en `.gitignore`), `css/estilo.css` con las variables CSS de la paleta del render (`render/tablon-dashboard.html`), `js/` con los archivos listados (vacíos, con comentario de su rol), `assets/`, `docs/`, `.gitignore` (`config.js`).
2. Crea `.github/workflows/deploy.yml`: en push a `main` → (a) validación estática (lint de HTML/JS, sin build, sin dependencias de pago) y (b) despliegue a GitHub Pages. BUSCA las versiones vigentes de las actions oficiales (deploy-pages y compañía) antes de fijarlas; no asumas tags. `permissions` mínimos (`pages: write`, `id-token: write`).
3. Si un paso requiere configurar el repo (Pages → fuente "GitHub Actions"), indícalo en el reporte como paso manual.
4. DoD: Actions en verde; `https://alexrequeni4dev-droid.github.io/tablon-familiar/` sirve el marco vacío; commit `feat(T1): esqueleto + CI Pages`.
