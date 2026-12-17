import config from "../config.ejemplo.js";
import {
  agregarRegistro,
  eliminarRegistro,
  leerAjuste,
  obtenerTodos
} from "./datos.js";

const CODIGOS_DIA = ["D", "L", "M", "X", "J", "V", "S"];
const HORA_FORMATTER = new Intl.DateTimeFormat("es-ES", {
  hour: "2-digit",
  minute: "2-digit"
});
const FECHA_FORMATTER = new Intl.DateTimeFormat("es-ES", {
  weekday: "short",
  day: "numeric",
  month: "short"
});
let eventos = [];
let personas = config.personas;

function fechaLocal(fecha) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}

function inicioDia(fecha) {
  return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
}

function fechaHoraEvento(fecha, hora) {
  const horaValida = /^\d{2}:\d{2}$/.test(hora || "");
  const horaLocal = horaValida ? hora : "12:00";
  const resultado = new Date(`${fecha}T${horaLocal}`);
  if (Number.isNaN(resultado.getTime())) return null;
  return { fecha: resultado, todoElDia: !horaValida };
}

function ocurrenciasDe(evento, hoy) {
  const inicio = inicioDia(hoy);
  const resultado = [];

  if (evento.tipo === "semanal") {
    for (let desplazamiento = 0; desplazamiento <= 14; desplazamiento++) {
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
    for (let anio = inicio.getFullYear(); anio <= inicio.getFullYear() + 1; anio++) {
      const fecha = new Date(anio, mes - 1, dia);
      if (fecha.getMonth() !== mes - 1 || fecha.getDate() !== dia) continue;
      const ocurrencia = fechaHoraEvento(fechaLocal(fecha), evento.hora);
      if (ocurrencia) resultado.push({ evento, ...ocurrencia });
    }
    return resultado;
  }

  if (evento.tipo === "puntual") {
    const ocurrencia = fechaHoraEvento(evento.fecha, evento.hora);
    if (ocurrencia) resultado.push({ evento, ...ocurrencia });
  }
  return resultado;
}

function personaDe(miembro) {
  return personas.find((persona) => persona.id === miembro);
}

function nombreMiembro(miembro) {
  if (miembro === "casa") return "Toda la familia";
  return personaDe(miembro)?.nombre || "Miembro de la familia";
}

function colorMiembro(miembro) {
  const color = personaDe(miembro)?.color;
  return /^#[0-9a-f]{6}$/i.test(color || "") ? color : "#3B82F6";
}

function crearBotonEliminar(evento) {
  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "boton-eliminar";
  boton.dataset.id = String(evento.id);
  boton.setAttribute("aria-label", `Eliminar ${evento.titulo}`);
  boton.textContent = "Eliminar";
  return boton;
}

function crearFilaEvento(ocurrencia, mostrarFecha) {
  const { evento, fecha, todoElDia } = ocurrencia;
  const fila = document.createElement("li");
  fila.className = "fila-evento";
  fila.style.setProperty("--color-miembro", colorMiembro(evento.miembro));

  const detalle = document.createElement("div");
  detalle.className = "detalle-evento";
  const titulo = document.createElement("strong");
  titulo.textContent = evento.titulo;
  const meta = document.createElement("span");
  const fechaTexto = mostrarFecha
    ? `${FECHA_FORMATTER.format(fecha)} · `
    : "";
  meta.textContent = `${fechaTexto}${todoElDia ? "Todo el día" : HORA_FORMATTER.format(fecha)} · ${nombreMiembro(evento.miembro)}`;
  detalle.append(titulo, meta);

  fila.append(detalle, crearBotonEliminar(evento));
  return fila;
}

function crearTarjetaMiembro(persona, ocurrencias, proximo) {
  const tarjeta = document.createElement("section");
  tarjeta.className = "tarjeta-miembro";
  tarjeta.style.setProperty("--color-miembro", colorMiembro(persona.id));
  const franja = document.createElement("div");
  franja.className = "franja-miembro";
  const cabecera = document.createElement("div");
  cabecera.className = "cabecera-miembro";
  const inicial = document.createElement("span");
  inicial.className = "avatar-miembro";
  inicial.textContent = (persona.apodo || persona.nombre || "?").slice(0, 1).toUpperCase();
  const nombre = document.createElement("h4");
  nombre.textContent = persona.nombre;
  const subtitulo = document.createElement("p");
  subtitulo.className = "subtitulo-miembro";
  subtitulo.textContent = ocurrencias.length
    ? `${ocurrencias.length} ${ocurrencias.length === 1 ? "EVENTO" : "EVENTOS"} HOY`
    : "SIN EVENTOS";
  const identidad = document.createElement("div");
  identidad.className = "identidad-miembro";
  identidad.append(nombre, subtitulo);
  cabecera.append(inicial, identidad);

  const lista = document.createElement("ul");
  lista.className = "eventos-miembro";
  if (ocurrencias.length) {
    for (const ocurrencia of ocurrencias) {
      const fila = crearFilaEvento(ocurrencia, false);
      fila.classList.add("evento-miembro");
      lista.append(fila);
    }
  } else {
    const vacio = document.createElement("li");
    vacio.className = "mensaje-vacio";
    vacio.textContent = "Sin eventos hoy";
    lista.append(vacio);
  }

  const chip = document.createElement("div");
  chip.className = "chip-proximo";
  const etiqueta = document.createElement("span");
  etiqueta.textContent = proximo ? "PRÓXIMO" : "SIN PRÓXIMOS EVENTOS";
  chip.append(etiqueta);
  if (proximo) {
    const detalle = document.createElement("strong");
    const fecha = FECHA_FORMATTER.format(proximo.fecha);
    const hora = proximo.todoElDia ? "Todo el día" : HORA_FORMATTER.format(proximo.fecha);
    detalle.textContent = `${proximo.evento.titulo} · ${fecha} · ${hora}`;
    chip.append(detalle);
  }
  tarjeta.append(franja, cabecera, lista, chip);
  return tarjeta;
}

function poblarSelectMiembros() {
  const select = document.getElementById("evento-miembro");
  const opciones = [new Option("Toda la familia", "casa")];
  for (const persona of personas) {
    opciones.push(new Option(persona.nombre, persona.id));
  }
  select.replaceChildren(...opciones);
}

function renderizar() {
  const ahora = new Date();
  const hoy = inicioDia(ahora);
  const ocurrencias = eventos.flatMap((evento) => ocurrenciasDe(evento, hoy))
    .sort((a, b) => a.fecha - b.fecha);
  const hoyTexto = fechaLocal(hoy);
  const deHoy = ocurrencias.filter((ocurrencia) => fechaLocal(ocurrencia.fecha) === hoyTexto);
  const proximos = ocurrencias.filter((ocurrencia) =>
    fechaLocal(ocurrencia.fecha) > hoyTexto &&
    (ocurrencia.fecha - hoy) / 86400000 < 7
  );
  const siguientes = ocurrencias.filter((ocurrencia) => ocurrencia.fecha >= ahora);
  const contador = document.getElementById("contador-agenda");
  contador.textContent = `${deHoy.length} ${deHoy.length === 1 ? "EVENTO" : "EVENTOS"}`;

  const agendaHoy = document.getElementById("agenda-hoy");
  const grupos = personas.map((persona) => {
    const propios = deHoy.filter((ocurrencia) =>
      ocurrencia.evento.miembro === persona.id || ocurrencia.evento.miembro === "casa"
    );
    const proximo = siguientes.find((ocurrencia) =>
      ocurrencia.evento.miembro === persona.id || ocurrencia.evento.miembro === "casa"
    );
    return crearTarjetaMiembro(persona, propios, proximo);
  });
  agendaHoy.replaceChildren(...grupos);

  const listaProximos = document.getElementById("lista-proximos");
  listaProximos.replaceChildren();
  if (!proximos.length) {
    const vacio = document.createElement("li");
    vacio.className = "mensaje-vacio";
    vacio.textContent = "No hay eventos programados para los próximos días.";
    listaProximos.append(vacio);
  } else {
    for (const ocurrencia of proximos) {
      listaProximos.append(crearFilaEvento(ocurrencia, true));
    }
  }

  const banner = document.getElementById("banner-evento");
  const siguiente = siguientes[0];
  if (!siguiente) {
    banner.hidden = true;
    return;
  }

  const minutos = Math.max(0, Math.ceil((siguiente.fecha - ahora) / 60000));
  document.getElementById("banner-titulo").textContent = siguiente.evento.titulo;
  document.getElementById("banner-miembro").textContent =
    `${nombreMiembro(siguiente.evento.miembro)} · ${FECHA_FORMATTER.format(siguiente.fecha)}`;
  document.getElementById("banner-hora").textContent =
    siguiente.todoElDia ? "Todo el día" : HORA_FORMATTER.format(siguiente.fecha);
  document.getElementById("banner-cuenta").textContent = String(minutos);
  const aviso = Number(siguiente.evento.aviso) || 0;
  const salida = document.getElementById("banner-salida");
  if (aviso > 0 && minutos <= aviso) {
    salida.textContent = minutos === 0 ? "ES AHORA" : `SALIR EN ${minutos} MIN`;
    salida.hidden = false;
  } else {
    salida.textContent = "";
    salida.hidden = true;
  }
  banner.hidden = false;
}

function mostrarError(mensaje) {
  const estado = document.getElementById("agenda-estado");
  estado.textContent = mensaje;
  estado.classList.add("error");
}

export async function iniciarAgenda() {
  const configuradas = await leerAjuste("personas");
  personas = Array.isArray(configuradas) && configuradas.length
    ? configuradas
    : config.personas;
  poblarSelectMiembros();

  const form = document.getElementById("form-evento");
  const fechaInput = document.getElementById("evento-fecha");
  const horaInput = document.getElementById("evento-hora");
  fechaInput.min = fechaLocal(new Date());
  fechaInput.value = fechaLocal(new Date());
  const proximaHora = new Date();
  proximaHora.setMinutes(Math.ceil((proximaHora.getMinutes() + 1) / 5) * 5, 0, 0);
  horaInput.value = `${String(proximaHora.getHours()).padStart(2, "0")}:${String(proximaHora.getMinutes()).padStart(2, "0")}`;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const estado = document.getElementById("agenda-estado");
    estado.textContent = "";
    estado.classList.remove("error");
    const datos = new FormData(form);
    const titulo = String(datos.get("titulo")).trim();
    const fecha = String(datos.get("fecha"));
    const hora = String(datos.get("hora"));
    if (!titulo || !fecha || !hora) {
      mostrarError("Indica el evento, la fecha y la hora.");
      return;
    }
    const fechaHora = new Date(`${fecha}T${hora}`);
    if (Number.isNaN(fechaHora.getTime()) || fechaHora < new Date()) {
      mostrarError("El evento debe tener una fecha y hora futuras.");
      return;
    }
    try {
      await agregarRegistro("eventos", {
        titulo,
        fecha,
        hora,
        miembro: String(datos.get("miembro")),
        tipo: "puntual",
        aviso: Number(datos.get("aviso")) || 0
      });
      form.reset();
      fechaInput.min = fechaLocal(new Date());
      fechaInput.value = fechaLocal(new Date());
      horaInput.value = hora;
      document.getElementById("evento-aviso").value = "30";
      eventos = await obtenerTodos("eventos");
      renderizar();
      estado.textContent = "Evento añadido.";
    } catch (error) {
      mostrarError(`No se pudo añadir el evento: ${error.message}`);
    }
  });

  document.getElementById("agenda-hoy").addEventListener("click", eliminarDesdeLista);
  document.getElementById("lista-proximos").addEventListener("click", eliminarDesdeLista);
  eventos = await obtenerTodos("eventos");
  renderizar();
  window.setInterval(renderizar, 60000);
}

async function eliminarDesdeLista(event) {
  const boton = event.target.closest("button[data-id]");
  if (!boton) return;
  try {
    await eliminarRegistro("eventos", Number(boton.dataset.id));
    eventos = await obtenerTodos("eventos");
    renderizar();
  } catch (error) {
    mostrarError(`No se pudo eliminar el evento: ${error.message}`);
  }
}
