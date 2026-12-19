import config from "../config.ejemplo.js";
import { agregarRegistro, eliminarMeta, guardarMeta, leerAjuste, obtenerTodos } from "./datos.js";
import { abrirModal, cerrarModal, confirmar, escapar, mostrarToast, notificarCambio } from "./modales.js";

let metas = [];
let personas = config.personas;
let semanaActual = "";
let filtro = "todos";
let inicializado = false;

function calcularSemanaISO(fecha) {
  const dia = new Date(Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()));
  dia.setUTCDate(dia.getUTCDate() + 4 - (dia.getUTCDay() || 7));
  const inicio = new Date(Date.UTC(dia.getUTCFullYear(), 0, 1));
  const numero = Math.ceil((((dia - inicio) / 86400000) + 1) / 7);
  return `${dia.getUTCFullYear()}-W${String(numero).padStart(2, "0")}`;
}

function colorPersona(persona) {
  return /^#[0-9a-f]{6}$/i.test(persona?.color || "") ? persona.color : "#2f6fd3";
}

function datosMeta(meta) {
  const objetivo = Number(meta.objetivo) > 0 ? Number(meta.objetivo) : 1;
  const progreso = Number.isFinite(Number(meta.progreso))
    ? Math.max(0, Number(meta.progreso))
    : (meta.hecha ? objetivo : 0);
  return {
    objetivo,
    progreso,
    nombre: String(meta.nombre || meta.titulo || ""),
    unidad: String(meta.unidad || "")
  };
}

function datosCumple(persona) {
  const fecha = persona.cumple || persona.fecha || "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return { dias: null, edad: null };
  const nacimiento = new Date(`${fecha}T00:00:00`);
  if (Number.isNaN(nacimiento.getTime())) return { dias: null, edad: null };
  const hoy = new Date();
  const hoyLocal = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  const proximo = new Date(hoy.getFullYear(), nacimiento.getMonth(), nacimiento.getDate());
  if (proximo < hoyLocal) proximo.setFullYear(proximo.getFullYear() + 1);
  let edad = hoy.getFullYear() - nacimiento.getFullYear();
  if (hoy.getMonth() < nacimiento.getMonth() ||
      (hoy.getMonth() === nacimiento.getMonth() && hoy.getDate() < nacimiento.getDate())) edad--;
  return { dias: Math.round((proximo - hoyLocal) / 86400000), edad };
}

function opcionesPersonas(seleccionado) {
  return personas.map((persona) =>
    `<option value="${escapar(String(persona.id))}"${String(persona.id) === String(seleccionado) ? " selected" : ""}>${escapar(persona.nombre)}</option>`
  ).join("");
}

function renderizarAnillos(metasSemana) {
  const contenedor = document.getElementById("hoy-fam");
  contenedor.innerHTML = personas.map((persona) => {
    const propias = metasSemana.filter((meta) => meta.miembro === persona.id);
    const porcentaje = propias.length
      ? Math.round(propias.reduce((suma, meta) => {
        const datos = datosMeta(meta);
        return suma + Math.min(1, datos.progreso / datos.objetivo);
      }, 0) / propias.length * 100)
      : null;
    const circunferencia = 2 * Math.PI * 26;
    const desfase = porcentaje === null ? circunferencia : circunferencia * (1 - porcentaje / 100);
    const cumple = datosCumple(persona);
    const tituloCumple = cumple.dias === null
      ? "sin cumpleaños configurado"
      : cumple.dias === 0
        ? `¡cumple ${cumple.edad} años hoy!`
        : `cumple en ${cumple.dias} días`;
    return `<div class="fam-c${cumple.dias === 0 ? " cumple" : ""}" data-nav="metas" data-miembro="${escapar(String(persona.id))}" role="button" tabindex="0"
      title="${escapar(persona.nombre)} · ${propias.length ? `${porcentaje}% de avance` : "sin metas esta semana"} · ${tituloCumple}">
      <div class="fam-ring"><svg viewBox="0 0 60 60" aria-hidden="true">
        <circle cx="30" cy="30" r="26" fill="none" stroke="#e8edf4" stroke-width="5"/>
        <circle cx="30" cy="30" r="26" fill="none" stroke="${colorPersona(persona)}" stroke-width="5"
          stroke-linecap="round" stroke-dasharray="${circunferencia.toFixed(1)}"
          stroke-dashoffset="${desfase.toFixed(1)}" transform="rotate(-90 30 30)"/>
      </svg><span class="fam-pct">${porcentaje === null ? "—" : `${porcentaje}%`}</span></div>
      <span class="fam-nombre">${escapar(persona.apodo || persona.nombre)}</span>
    </div>`;
  }).join("");
}

function renderizarPortada(metasSemana) {
  document.getElementById("hoy-metas").innerHTML = metasSemana.length
    ? metasSemana.slice(0, 6).map((meta) => {
      const datos = datosMeta(meta);
      const persona = personas.find((item) => item.id === meta.miembro);
      const porcentaje = Math.min(100, Math.round(100 * datos.progreso / datos.objetivo));
      const asignado = persona
        ? `<span class="punto" style="background:${colorPersona(persona)}"></span>${escapar(persona.nombre)} · `
        : "";
      return `<div class="mini-meta"><div class="fila"><span>${asignado}${escapar(datos.nombre)}</span>
        <b>${datos.progreso}/${datos.objetivo}</b></div><div class="barra">
        <div class="fill${porcentaje >= 100 ? " alcanzada" : ""}" style="width:${porcentaje}%"></div></div></div>`;
    }).join("")
    : '<p class="mini">Sin metas esta semana.</p>';
}

function renderizar() {
  const metasSemana = metas.filter((meta) => meta.semana === semanaActual);
  renderizarAnillos(metasSemana);
  renderizarPortada(metasSemana);

  const chips = document.getElementById("chips-metas");
  chips.innerHTML = `<button class="chip${filtro === "todos" ? " activa" : ""}" data-filtro="todos" type="button">Todos</button>` +
    personas.map((persona) => `<button class="chip${filtro === String(persona.id) ? " activa" : ""}" data-filtro="${escapar(String(persona.id))}" type="button">
      <span class="punto" style="background:${colorPersona(persona)}"></span>${escapar(persona.nombre)}</button>`).join("");
  const paraMostrar = (filtro === "todos"
    ? metasSemana
    : metasSemana.filter((meta) => String(meta.miembro) === filtro))
    .sort((a, b) => Number(Boolean(a.hecha)) - Number(Boolean(b.hecha)) ||
      datosMeta(a).nombre.localeCompare(datosMeta(b).nombre, "es"));
  document.getElementById("metas-grid").innerHTML = paraMostrar.length
    ? paraMostrar.map((meta) => {
      const datos = datosMeta(meta);
      const persona = personas.find((item) => item.id === meta.miembro);
      const porcentaje = Math.min(100, Math.round(100 * datos.progreso / datos.objetivo));
      const pill = persona
        ? `<span class="pill-miembro" style="background:${colorPersona(persona)}">${escapar(persona.nombre)}</span>`
        : "";
      return `<div class="card meta-card" data-meta="${meta.id}">
        <div class="card-cab">${pill}<h3 class="meta-nombre" title="Pulsa para editar la meta">${escapar(datos.nombre)}</h3>
          <button class="btn-icono meta-x" type="button" title="Eliminar meta" aria-label="Eliminar ${escapar(datos.nombre)}">✕</button></div>
        <div class="meta-barra"><div class="meta-fill${porcentaje >= 100 ? " alcanzada" : ""}" style="width:${porcentaje}%"></div></div>
        <div class="meta-pie"><button class="btn-mini menos" type="button" title="Restar uno">−</button>
          <span class="val">${datos.progreso}/${datos.objetivo}</span><span class="unidad">${escapar(datos.unidad)}</span>
          <button class="btn-mini mas" type="button" title="Sumar uno">+</button></div>
      </div>`;
    }).join("")
    : '<p class="mini" style="padding:1rem">Sin metas que mostrar aquí. Crea la primera con «Nueva meta».</p>';
}

async function cargar() {
  [metas, personas] = await Promise.all([
    obtenerTodos("metas"),
    leerAjuste("personas").then((valor) => Array.isArray(valor) ? valor : config.personas)
  ]);
  if (!personas.some((persona) => String(persona.id) === filtro)) filtro = "todos";
  renderizar();
}

function abrirFormulario(meta = null) {
  if (!personas.length) {
    mostrarToast("Añade primero un miembro de la familia en Ajustes.");
    return;
  }
  const nuevo = !meta;
  const datos = meta ? datosMeta(meta) : { nombre: "", objetivo: 1, progreso: 0, unidad: "" };
  abrirModal({
    titulo: nuevo ? "Nueva meta" : "Editar meta",
    cuerpo: `<label class="etq" for="meta-nombre">Nombre</label>
      <input class="aj-input" id="meta-nombre" maxlength="100" value="${escapar(datos.nombre)}" placeholder="p. ej. Beber agua">
      <label class="etq" for="meta-miembro">De quién</label>
      <select class="aj-input" id="meta-miembro">${opcionesPersonas(meta?.miembro ?? personas[0].id)}</select>
      <label class="etq" for="meta-objetivo">Objetivo semanal</label>
      <input class="aj-input" id="meta-objetivo" type="number" min="1" step="1" value="${datos.objetivo}">
      <label class="etq" for="meta-unidad">Unidad (opcional)</label>
      <input class="aj-input" id="meta-unidad" maxlength="30" value="${escapar(datos.unidad)}" placeholder="p. ej. vasos, km, sesiones">`,
    botones: [
      { texto: "Cancelar", accion: cerrarModal },
      { texto: "Guardar", clase: "primario", accion: async () => {
        const formulario = document.getElementById("modal");
        const titulo = formulario.querySelector("#meta-nombre").value.trim();
        const objetivo = Number(formulario.querySelector("#meta-objetivo").value);
        if (!titulo || !Number.isInteger(objetivo) || objetivo < 1) {
          mostrarToast("Indica un nombre y un objetivo entero mayor que cero.");
          return;
        }
        const miembro = formulario.querySelector("#meta-miembro").value;
        const unidad = formulario.querySelector("#meta-unidad").value.trim();
        if (meta) {
          await guardarMeta(meta.id, {
            titulo,
            miembro,
            objetivo,
            progreso: datosMeta(meta).progreso,
            unidad
          });
        } else {
          const persona = personas.find((item) => String(item.id) === miembro);
          await agregarRegistro("metas", {
            titulo,
            miembro,
            semana: semanaActual,
            hecha: false,
            puntos: persona?.puntos ? 1 : 0,
            objetivo,
            progreso: 0,
            unidad
          });
        }
        cerrarModal();
        mostrarToast(meta ? "Meta guardada" : "Meta añadida");
        notificarCambio();
      } }
    ]
  });
}

async function actualizarProgreso(meta, delta) {
  const datos = datosMeta(meta);
  try {
    await guardarMeta(meta.id, { objetivo: datos.objetivo, progreso: Math.max(0, datos.progreso + delta) });
    notificarCambio();
  } catch (error) {
    mostrarToast(`No se pudo actualizar la meta: ${error.message}`);
  }
}

export async function iniciarMetas() {
  if (inicializado) return;
  inicializado = true;
  semanaActual = calcularSemanaISO(new Date());
  document.getElementById("btn-nueva-meta").addEventListener("click", () => abrirFormulario());
  document.getElementById("chips-metas").addEventListener("click", (evento) => {
    const boton = evento.target.closest("[data-filtro]");
    if (!boton) return;
    filtro = boton.dataset.filtro;
    renderizar();
  });
  document.getElementById("metas-grid").addEventListener("click", async (evento) => {
    const tarjeta = evento.target.closest("[data-meta]");
    if (!tarjeta) return;
    const meta = metas.find((item) => String(item.id) === tarjeta.dataset.meta);
    if (!meta) return;
    if (evento.target.closest(".mas")) return void actualizarProgreso(meta, 1);
    if (evento.target.closest(".menos")) return void actualizarProgreso(meta, -1);
    if (evento.target.closest(".meta-x")) {
      if (!await confirmar("Eliminar meta", `¿Quitar «${datosMeta(meta).nombre}»? Se perderá su progreso.`)) return;
      try {
        await eliminarMeta(meta.id);
        mostrarToast("Meta eliminada");
        notificarCambio();
      } catch (error) {
        mostrarToast(`No se pudo eliminar la meta: ${error.message}`);
      }
      return;
    }
    if (evento.target.closest(".meta-nombre")) abrirFormulario(meta);
  });
  document.addEventListener("tablon:actualizar", () => {
    const semana = calcularSemanaISO(new Date());
    if (semana !== semanaActual) semanaActual = semana;
    void cargar().catch((error) => mostrarToast(`No se pudieron actualizar las metas: ${error.message}`));
  });
  window.setInterval(() => {
    const semana = calcularSemanaISO(new Date());
    if (semana !== semanaActual) {
      semanaActual = semana;
      void cargar().catch((error) => mostrarToast(`No se pudieron actualizar las metas: ${error.message}`));
    }
  }, 60000);
  await cargar();
}
