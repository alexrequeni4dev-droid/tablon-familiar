// Validador pre-push del Tablón Familiar (sin dependencias, CommonJS).
// Comprueba: (1) sintaxis de los .js validándolos como módulos ES (truco .mjs
// temporal con node --check, sin ejecutar nada) y (2) referencias locales rotas
// de index.html. Uso: node tools/validar.js  (la raíz se deduce de __dirname)
"use strict";

const fs = require("fs");
const path = require("path");
const os = require("os");
const { execFileSync } = require("child_process");

const RAIZ = path.resolve(__dirname, "..");
let fallos = 0;
let avisos = 0;

function ok(msg) { console.log("[OK] " + msg); }
function mal(msg) { console.log("[X] " + msg); fallos++; }
function aviso(msg) { console.log("[!] " + msg); avisos++; }

// --- 1) Sintaxis JS como módulos ES ---
// node --check sobre un .mjs SIEMPRE parsea como ESM (import/export), sin
// ejecutar el código: perfecto para código de navegador (window, document...).
function recorreJs(dir, lista) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        if (e.name === "node_modules" || e.name.startsWith(".")) continue;
        const p = path.join(dir, e.name);
        if (e.isDirectory()) recorreJs(p, lista);
        else if (e.name.endsWith(".js")) lista.push(p);
    }
}

const archivos = [];
["js", "test"].forEach(function (d) {
    const p = path.join(RAIZ, d);
    if (fs.existsSync(p)) recorreJs(p, archivos);
});
fs.readdirSync(RAIZ).forEach(function (n) {
    if (n.endsWith(".js")) archivos.push(path.join(RAIZ, n));
});

if (archivos.length === 0) {
    aviso("Sin archivos .js todavía (normal antes de las tareas T1/T2)");
} else {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tablon-"));
    for (const a of archivos) {
        const destino = path.join(tmp, path.basename(a) + ".mjs");
        fs.copyFileSync(a, destino);
        try {
            execFileSync(process.execPath, ["--check", destino], { stdio: "pipe" });
            ok("Sintaxis ES: " + path.relative(RAIZ, a));
        } catch (e) {
            const detalle = String(e.stderr || e.message).split("\n")[0].trim();
            mal("Sintaxis ES: " + path.relative(RAIZ, a) + " -> " + detalle);
        }
    }
    fs.rmSync(tmp, { recursive: true, force: true });
}

// --- 2) Referencias locales de index.html ---
const idx = path.join(RAIZ, "index.html");
if (!fs.existsSync(idx)) {
    aviso("Sin index.html todavía (se crea en la tarea T1)");
} else {
    const html = fs.readFileSync(idx, "utf8");
    const refs = [];
    html.replace(/(?:src|href)\s*=\s*["']([^"'#?]+)["']/g, function (m, u) {
        refs.push(u);
        return m;
    });
    const locales = refs.filter(function (u) {
        return !/^https?:/i.test(u) && !/^data:/i.test(u) && !/^\/\//.test(u);
    });
    if (locales.length === 0) ok("index.html sin referencias locales que comprobar");
    for (const r of locales) {
        const rel = r.replace(/^\//, "");
        if (fs.existsSync(path.join(RAIZ, rel))) ok("Referencia: " + r);
        else mal("Referencia rota: " + r);
    }
}

// --- 3) Resumen ---
console.log("");
if (fallos > 0) {
    console.log("[X] " + fallos + " fallo(s), " + avisos + " aviso(s). NO pushear.");
    process.exit(1);
}
console.log("[OK] Todo correcto (" + avisos + " aviso(s)). Listo para push.");
process.exit(0);
