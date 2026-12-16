import config from "../config.ejemplo.js";
import {
  agregarRegistro,
  cambiarEstadoMeta,
  eliminarMeta,
  leerAjuste,
  obtenerTodos
} from "./datos.js";

let metas = [];
let personas = config.personas;
let semanaActual = "";

function fechaLocal(fecha) {
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;
}

function calcularSemanaISO(fecha) {
  const dia = new Date(Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()));
  dia.setUTCDate(dia.getUTCDate() + 4 - (dia.getUTCDay() || 7));
  const inicio = new Date(Date.UTC(dia.getUTCFullYear(), 0, 1));
  const numero = Math.ceil((((dia - inicio) / 86400000) + 1) / 7);
  return `${dia.getUTCFullYear()}-W${String(numero).padStart(2, "0")}`;
}

function colorPersona(persona) {
  return /^#[0-9a-f]{6}$/i.test(persona.color || "") ? persona.color : "#3B82F6";
}

function actualizarEstado(mensaje, error = false) {
  const estado = document.getElementById("metas-estado");
  estado.textContent = mensaje;
  estado.classList.toggle("error", error);
}

function renderizarAnillos(metasSemana) {
  const contenedor = document.getElementById("anillos-metas");
  const anillos = personas.map((persona) => {
    const propias = metasSemana.filter((meta) => meta.miembro === persona.id);
    const hechas = propias.filter((meta) => meta.hecha).length;
    const anillo = document.createElement("div");
    anillo.className = "anillo-meta";
    anillo.style.setProperty("--color-miembro", colorPersona(persona));
    anillo.style.setProperty("--avance", `${propias.length ? (hechas / propias.length) * 360 : 0}deg`);
    anillo.setAttribute("role", "img");
    anillo.setAttribute("aria-label", `${persona.nombre}: ${hechas} de ${propias.length} metas completadas`);
    const cifra = document.createElement("span");
    cifra.textContent = `${hechas}/${propias.length}`;
    const nombre = document.createElement("strong");
    nombre.textContent = persona.nombre;
    anillo.append(cifra);
    const grupo = document.createElement("div");
    grupo.className = "grupo-anillo";
    grupo.append(anillo, nombre);
    return grupo;
  });
  contenedor.replaceChildren(...anillos);
}

function crearFilaMeta(meta, persona) {
  const fila = document.createElement("li");
  fila.className = "fila-meta";
  if (meta.hecha) fila.classList.add("meta-hecha");
  const label = document.createElement("label");
  label.className = "meta-label";
  const check = document.createElement("input");
  check.type = "checkbox";
  check.checked = Boolean(meta.hecha);
  check.dataset.id = String(meta.id);
  check.setAttribute("aria-label", `Marcar ${meta.titulo} para ${persona?.nombre || "la familia"}`);
  const detalle = document.createElement("span");
  detalle.textContent = `${meta.titulo} · ${persona?.nombre || "Familia"}`;
  label.append(check, detalle);
  const puntos = document.createElement("span");
  puntos.className = "puntos-meta";
  puntos.textContent = meta.puntos ? `+${meta.puntos} pt` : "";
  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "boton-eliminar";
  boton.dataset.id = String(meta.id);
  boton.setAttribute("aria-label", `Eliminar meta ${meta.titulo}`);
  boton.textContent = "Eliminar";
  fila.append(label, puntos, boton);
  return fila;
}

function renderizar() {
  const metasSemana = metas.filter((meta) => meta.semana === semanaActual);
  renderizarAnillos(metasSemana);
  const lista = document.getElementById("lista-metas");
  if (!metasSemana.length) {
    const vacio = document.createElement("li");
    vacio.className = "mensaje-vacio";
    vacio.textContent = "Aún no hay metas para esta semana.";
    lista.replaceChildren(vacio);
    return;
  }
  const ordenadas = [...metasSemana].sort((a, b) =>
    Number(Boolean(a.hecha)) - Number(Boolean(b.hecha)) ||
    a.titulo.localeCompare(b.titulo, "es")
  );
  lista.replaceChildren(...ordenadas.map((meta) =>
    crearFilaMeta(meta, personas.find((persona) => persona.id === meta.miembro))
  ));
}

export async function iniciarMetas() {
  semanaActual = calcularSemanaISO(new Date());
  const configuradas = await leerAjuste("personas");
  personas = Array.isArray(configuradas) && configuradas.length
    ? configuradas
    : config.personas;
  const select = document.getElementById("meta-miembro");
  select.replaceChildren(...personas.map((persona) => new Option(persona.nombre, persona.id)));

  const form = document.getElementById("form-meta");
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    actualizarEstado("");
    const datos = new FormData(form);
    const titulo = String(datos.get("titulo")).trim();
    const miembro = String(datos.get("miembro"));
    if (!titulo || !personas.some((persona) => persona.id === miembro)) {
      actualizarEstado("Indica la meta y el miembro de la familia.", true);
      return;
    }
    try {
      const persona = personas.find((item) => item.id === miembro);
      await agregarRegistro("metas", {
        miembro,
        titulo,
        semana: semanaActual,
        hecha: false,
        puntos: persona.puntos ? 1 : 0
      });
      form.reset();
      metas = await obtenerTodos("metas");
      renderizar();
      actualizarEstado("Meta añadida.");
    } catch (error) {
      actualizarEstado(`No se pudo añadir la meta: ${error.message}`, true);
    }
  });

  const lista = document.getElementById("lista-metas");
  lista.addEventListener("change", async (event) => {
    const check = event.target.closest("input[type=checkbox][data-id]");
    if (!check) return;
    try {
      await cambiarEstadoMeta(Number(check.dataset.id), check.checked);
      metas = await obtenerTodos("metas");
      renderizar();
    } catch (error) {
      check.checked = !check.checked;
      actualizarEstado(`No se pudo actualizar la meta: ${error.message}`, true);
    }
  });
  lista.addEventListener("click", async (event) => {
    const boton = event.target.closest("button[data-id]");
    if (!boton) return;
    try {
      await eliminarMeta(Number(boton.dataset.id));
      metas = await obtenerTodos("metas");
      renderizar();
    } catch (error) {
      actualizarEstado(`No se pudo eliminar la meta: ${error.message}`, true);
    }
  });

  metas = await obtenerTodos("metas");
  renderizar();
  window.setInterval(() => {
    const semana = calcularSemanaISO(new Date());
    if (semana !== semanaActual) {
      semanaActual = semana;
      renderizar();
    }
  }, 60000);
}
