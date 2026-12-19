import config from "../config.ejemplo.js";
import { agregarRegistro, eliminarRegistro, guardarRegistro, leerAjuste, obtenerTodos } from "./datos.js";
import { abrirModal, cerrarModal, confirmar, escapar, mostrarToast, notificarCambio } from "./modales.js";

const CODIGOS_DIA = ["D", "L", "M", "X", "J", "V", "S"];
const DIAS_SEMANA = [
  ["L", "Lunes"], ["M", "Martes"], ["X", "Miércoles"], ["J", "Jueves"],
  ["V", "Viernes"], ["S", "Sábado"], ["D", "Domingo"]
];
let eventos = [];
let personas = config.personas;
let semOffset = 0;
let inicializado = false;

function fechaLocal(fecha) {
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;
}

function inicioDia(fecha) {
  return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
}

function colorMiembro(miembro) {
  const persona = personas.find((item) => item.id === miembro);
  return /^#[0-9a-f]{6}$/i.test(persona?.color || "") ? persona.color : "#2f6fd3";
}

function nombreMiembro(miembro) {
  if (miembro === "casa" || miembro === "familia") return "Toda la familia";
  return personas.find((persona) => persona.id === miembro)?.nombre || "Sin asignar";
}

function fechaHoraEvento(fecha, hora) {
  const horaValida = /^\d{2}:\d{2}$/.test(hora || "");
  const instante = new Date(`${fecha}T${horaValida ? hora : "12:00"}`);
  return Number.isNaN(instante.getTime())
    ? null
    : { fecha: instante, todoElDia: !horaValida };
}

function ocurrenciasDe(evento, inicio, dias) {
  const resultado = [];
  if (evento.tipo === "semanal") {
    for (let desplazamiento = 0; desplazamiento < dias; desplazamiento++) {
      const fecha = new Date(inicio);
      fecha.setDate(fecha.getDate() + desplazamiento);
      if (CODIGOS_DIA[fecha.getDay()] !== evento.fecha) continue;
      const ocurrencia = fechaHoraEvento(fechaLocal(fecha), evento.hora);
      if (ocurrencia) resultado.push({ evento, ...ocurrencia });
    }
    return resultado;
  }
  if (evento.tipo === "cumple" && /^\d{4}-\d{2}-\d{2}$/.test(evento.fecha || "")) {
    const mes = Number(evento.fecha.slice(5, 7));
    const dia = Number(evento.fecha.slice(8, 10));
    const fin = new Date(inicio);
    fin.setDate(fin.getDate() + dias);
    for (let anio = inicio.getFullYear(); anio <= fin.getFullYear(); anio++) {
      const fecha = new Date(anio, mes - 1, dia);
      if (fecha.getMonth() !== mes - 1 || fecha.getDate() !== dia) continue;
      if (fecha < inicio || fecha >= fin) continue;
      const ocurrencia = fechaHoraEvento(fechaLocal(fecha), evento.hora);
      if (ocurrencia) resultado.push({ evento, ...ocurrencia });
    }
    return resultado;
  }
  if (evento.tipo === "puntual") {
    const ocurrencia = fechaHoraEvento(evento.fecha, evento.hora);
    if (ocurrencia && ocurrencia.fecha >= inicio &&
        ocurrencia.fecha < new Date(inicio.getTime() + dias * 86400000)) {
      resultado.push({ evento, ...ocurrencia });
    }
  }
  return resultado;
}

function ocurrenciasRango(inicio, dias) {
  const cumpleaños = personas
    .filter((persona) => !eventos.some((evento) =>
      evento.tipo === "cumple" && String(evento.miembro) === String(persona.id)))
    .map((persona) => {
      const fecha = persona.cumple || persona.fecha;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha || "")) return null;
      return {
        id: `cumple-${persona.id}`,
        titulo: `Cumpleaños de ${persona.nombre}`,
        fecha,
        hora: "",
        miembro: persona.id,
        aviso: 0,
        tipo: "cumple",
        generadoDePersona: true
      };
    })
    .filter(Boolean);
  return [...eventos, ...cumpleaños]
    .flatMap((evento) => ocurrenciasDe(evento, inicio, dias))
    .sort((a, b) => a.fecha - b.fecha);
}

function duracionLegible(milisegundos) {
  const minutos = Math.max(0, Math.round(milisegundos / 60000));
  const dias = Math.floor(minutos / 1440);
  const horas = Math.floor((minutos % 1440) / 60);
  const resto = minutos % 60;
  if (dias) return `${dias} d ${horas} h`;
  if (horas) return `${horas} h ${resto} min`;
  return `${resto} min`;
}

function renderizarHoy() {
  const ahora = new Date();
  const hoy = inicioDia(ahora);
  const textoHoy = fechaLocal(hoy);
  const ocurrencias = ocurrenciasRango(hoy, 7);
  const deHoy = ocurrencias.filter((item) => fechaLocal(item.fecha) === textoHoy);
  const futuras = ocurrencias.filter((item) => fechaLocal(item.fecha) > textoHoy);

  document.getElementById("hoy-agenda-sub").textContent =
    `${deHoy.length} ${deHoy.length === 1 ? "evento" : "eventos"}`;
  document.getElementById("hoy-agenda").innerHTML = deHoy.length
    ? deHoy.map((item) => {
      const evento = item.evento;
      const clase = item.fecha < ahora ? " pasado" : "";
      const nota = evento.notas ? `<div class="ev-notas">${escapar(evento.notas)}</div>` : "";
      return `<div class="ev-chip${clase}" style="border-left-color:${colorMiembro(evento.miembro)}">
        <span class="ev-hora">${item.todoElDia ? "—" : evento.hora}</span>
        <div><div class="ev-titulo">${escapar(evento.titulo)}</div>
          <div class="ev-quien"><span class="punto" style="background:${colorMiembro(evento.miembro)}"></span>${escapar(nombreMiembro(evento.miembro))}</div>
          ${nota}</div></div>`;
    }).join("")
    : '<p class="mini" style="padding:.7rem 0">Sin eventos hoy. Disfrutad el día.</p>';

  document.getElementById("hoy-proximos").innerHTML = Array.from({ length: 6 }, (_, indice) => {
    const fecha = new Date(hoy);
    fecha.setDate(fecha.getDate() + indice + 1);
    const iso = fechaLocal(fecha);
    const delDia = futuras.filter((item) => fechaLocal(item.fecha) === iso);
    const titulos = delDia.slice(0, 2).map((item) =>
      `<span class="punto" style="background:${colorMiembro(item.evento.miembro)}"></span>${escapar(item.evento.titulo)}`
    ).join(" · ");
    const nombreDia = fecha.toLocaleDateString("es-ES", { weekday: "long" });
    const mes = fecha.toLocaleDateString("es-ES", { month: "short" });
    return `<div class="dia-fila"><div class="dia-fecha">${fecha.getDate()} ${escapar(mes)}
      <span class="mini-dia">${escapar(nombreDia.charAt(0).toUpperCase() + nombreDia.slice(1))}</span></div>
      <div class="mini">${titulos || "—"}</div><div class="dia-n">${delDia.length
        ? `<b>${delDia.length}</b> ${delDia.length === 1 ? "evento" : "eventos"}` : "Sin eventos"}</div></div>`;
  }).join("");

  const siguiente = ocurrenciasRango(hoy, 366).find((item) => item.fecha >= ahora);
  const banner = document.getElementById("franja-evento");
  if (!siguiente) {
    banner.className = "franja";
    banner.innerHTML = '<span class="etq-chip">Siguiente</span><span class="mini">Nada más en la agenda por ahora. Buen día.</span>';
    return;
  }
  const evento = siguiente.evento;
  const minutos = Math.max(0, Math.ceil((siguiente.fecha - ahora) / 60000));
  const cuando = fechaLocal(siguiente.fecha) === textoHoy
    ? "hoy"
    : siguiente.fecha.toLocaleDateString("es-ES", {
      weekday: "long",
      day: "numeric",
      month: "short"
    });
  const aviso = Math.max(0, Number(evento.aviso) || 0);
  const avisoActivo = aviso > 0 && minutos <= aviso;
  banner.className = `franja${avisoActivo ? (minutos === 0 ? " aviso-activo" : " aviso-ventana") : ""}`;
  banner.innerHTML = `<span class="etq-chip">Siguiente</span><strong>${escapar(evento.titulo)}</strong>
    <span class="pill-miembro" style="background:${colorMiembro(evento.miembro)}">${escapar(nombreMiembro(evento.miembro))}</span>
    <span class="mini">${escapar(cuando)} · ${siguiente.todoElDia ? "todo el día" : escapar(evento.hora)} · quedan ${duracionLegible(siguiente.fecha - ahora)}</span>
    ${aviso ? `<span class="etq-chip" style="margin-left:auto">${avisoActivo ? "aviso activo" : `aviso ${aviso} min antes`}</span>` : ""}`;
}

function renderizarSemana() {
  const inicio = new Date();
  inicio.setDate(inicio.getDate() + semOffset * 7);
  const corta = (fecha) => `${fecha.getDate()} ${fecha.toLocaleDateString("es-ES", { month: "short" })}`;
  document.getElementById("sem-titulo").textContent = semOffset === 0
    ? "Próximos 7 días"
    : `${corta(inicio)} — ${corta(new Date(inicio.getTime() + 6 * 86400000))}`;
  const ocurrencias = ocurrenciasRango(inicioDia(inicio), 7);
  document.getElementById("sem-grid").innerHTML = Array.from({ length: 7 }, (_, indice) => {
    const fecha = new Date(inicio);
    fecha.setDate(fecha.getDate() + indice);
    const iso = fechaLocal(fecha);
    const hoy = iso === fechaLocal(new Date());
    const delDia = ocurrencias.filter((item) => fechaLocal(item.fecha) === iso);
    const lista = delDia.length ? delDia.map((item) => {
      const contenido = `<b>${item.todoElDia ? "Todo el día" : escapar(item.evento.hora)}</b>${escapar(item.evento.titulo)}`;
      const color = colorMiembro(item.evento.miembro);
      if (item.evento.generadoDePersona) {
        return `<div class="ev-mini" style="border-left:.32rem solid ${color}">${contenido}</div>`;
      }
      return `<button class="ev-mini" type="button" data-ev="${item.evento.id}"
        style="border-left:.32rem solid ${color}"
        title="${escapar(item.evento.titulo)} · ${escapar(nombreMiembro(item.evento.miembro))}">${contenido}</button>`;
    }).join("") : '<div class="sin-eventos">Sin eventos</div>';
    return `<div class="card dia-card${hoy ? " hoy-card" : ""}">
      <div class="dia-cab"><div class="d-sem">${hoy ? "Hoy" : escapar(fecha.toLocaleDateString("es-ES", { weekday: "long" }))}</div>
      <div class="d-num">${fecha.getDate()} ${escapar(fecha.toLocaleDateString("es-ES", { month: "short" }))}</div></div>
      <div class="scroll">${lista}</div></div>`;
  }).join("");
}

async function cargar() {
  [eventos, personas] = await Promise.all([
    obtenerTodos("eventos"),
    leerAjuste("personas").then((valor) => Array.isArray(valor) ? valor : config.personas)
  ]);
  renderizarHoy();
  renderizarSemana();
}

function opcionesPersonas(seleccionado) {
  const opciones = [`<option value="casa"${seleccionado === "casa" || seleccionado === "familia" ? " selected" : ""}>Toda la familia</option>`];
  for (const persona of personas) {
    const id = String(persona.id);
    opciones.push(`<option value="${escapar(id)}"${id === String(seleccionado) ? " selected" : ""}>${escapar(persona.nombre)}</option>`);
  }
  return opciones.join("");
}

function abrirFormularioEvento(evento = null) {
  const nuevo = !evento;
  const tipo = evento?.tipo || "puntual";
  const fecha = tipo === "semanal" ? "" : (evento?.fecha || fechaLocal(new Date()));
  const dia = tipo === "semanal" ? evento.fecha : "L";
  abrirModal({
    titulo: nuevo ? "Añadir evento" : "Editar evento",
    cuerpo: `<label class="etq" for="ev-titulo">Título</label>
      <input class="aj-input" id="ev-titulo" maxlength="100" value="${escapar(evento?.titulo || "")}" placeholder="p. ej. Mercado semanal">
      <label class="etq" for="ev-tipo">Tipo</label>
      <select class="aj-input" id="ev-tipo">
        <option value="puntual"${tipo === "puntual" ? " selected" : ""}>Una vez</option>
        <option value="semanal"${tipo === "semanal" ? " selected" : ""}>Cada semana</option>
        <option value="cumple"${tipo === "cumple" ? " selected" : ""}>Cumpleaños anual</option>
      </select>
      <div id="ev-fecha-wrap"><label class="etq" for="ev-fecha">Fecha</label>
        <input class="aj-input" id="ev-fecha" type="date" value="${escapar(fecha)}"></div>
      <div id="ev-dia-wrap"><label class="etq" for="ev-dia">Día de la semana</label>
        <select class="aj-input" id="ev-dia">${DIAS_SEMANA.map(([codigo, nombre]) =>
          `<option value="${codigo}"${codigo === dia ? " selected" : ""}>${nombre}</option>`).join("")}</select></div>
      <label class="etq" for="ev-hora">Hora (opcional)</label>
      <input class="aj-input" id="ev-hora" type="time" value="${escapar(evento?.hora || "")}">
      <label class="etq" for="ev-miembro">¿Para quién?</label>
      <select class="aj-input" id="ev-miembro">${opcionesPersonas(evento?.miembro)}</select>
      <label class="etq" for="ev-aviso">Aviso previo</label>
      <select class="aj-input" id="ev-aviso">${[[0, "Sin aviso"], [5, "5 min antes"], [15, "15 min antes"], [30, "30 min antes"], [60, "1 hora antes"], [120, "2 horas antes"]].map(([minutos, texto]) =>
        `<option value="${minutos}"${Number(evento?.aviso || 0) === minutos ? " selected" : ""}>${texto}</option>`).join("")}</select>
      <label class="etq" for="ev-notas">Notas (opcional)</label>
      <input class="aj-input" id="ev-notas" maxlength="300" value="${escapar(evento?.notas || "")}" placeholder="Detalles del evento">`,
    botones: [
      ...(!nuevo ? [{
        texto: "Eliminar", clase: "peligro", accion: async () => {
          if (!await confirmar("Eliminar evento", `¿Eliminar «${evento.titulo}»?`)) return;
          await eliminarRegistro("eventos", evento.id);
          cerrarModal();
          mostrarToast("Evento eliminado");
          notificarCambio();
        }
      }] : []),
      { texto: "Cancelar", accion: cerrarModal },
      { texto: "Guardar", clase: "primario", accion: async () => {
        const formulario = document.getElementById("modal");
        const tipoNuevo = formulario.querySelector("#ev-tipo").value;
        const titulo = formulario.querySelector("#ev-titulo").value.trim();
        const fechaNuevo = tipoNuevo === "semanal"
          ? formulario.querySelector("#ev-dia").value
          : formulario.querySelector("#ev-fecha").value;
        if (!titulo || !fechaNuevo) {
          mostrarToast("Indica un título y una fecha o día.");
          return;
        }
        const datos = {
          titulo,
          tipo: tipoNuevo,
          fecha: fechaNuevo,
          hora: formulario.querySelector("#ev-hora").value,
          miembro: formulario.querySelector("#ev-miembro").value,
          aviso: Number(formulario.querySelector("#ev-aviso").value) || 0,
          notas: formulario.querySelector("#ev-notas").value.trim()
        };
        if (evento) await guardarRegistro("eventos", { ...evento, ...datos });
        else await agregarRegistro("eventos", datos);
        cerrarModal();
        mostrarToast(nuevo ? "Evento añadido" : "Evento guardado");
        notificarCambio();
      } }
    ]
  });

  const actualizarCampos = () => {
    const semanal = document.getElementById("ev-tipo").value === "semanal";
    document.getElementById("ev-fecha-wrap").hidden = semanal;
    document.getElementById("ev-dia-wrap").hidden = !semanal;
  };
  document.getElementById("ev-tipo").addEventListener("change", actualizarCampos);
  actualizarCampos();
}

export async function iniciarAgenda() {
  if (inicializado) return;
  inicializado = true;
  document.getElementById("btn-nuevo-evento").addEventListener("click", () => abrirFormularioEvento());
  document.getElementById("sem-prev").addEventListener("click", () => { semOffset--; void cargar(); });
  document.getElementById("sem-next").addEventListener("click", () => { semOffset++; void cargar(); });
  document.getElementById("sem-grid").addEventListener("click", (evento) => {
    const boton = evento.target.closest("[data-ev]");
    if (!boton) return;
    const registro = eventos.find((item) => String(item.id) === boton.dataset.ev);
    if (registro) abrirFormularioEvento(registro);
  });
  document.addEventListener("tablon:actualizar", () => {
    void cargar().catch((error) => mostrarToast(`No se pudo actualizar la agenda: ${error.message}`));
  });
  window.setInterval(() => {
    void cargar().catch((error) => mostrarToast(`No se pudo actualizar la agenda: ${error.message}`));
  }, 60000);
  await cargar();
}
