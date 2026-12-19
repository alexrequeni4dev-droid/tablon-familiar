import { guardarAjuste, leerAjuste } from "./datos.js";
import { abrirModal, cerrarModal, escapar, mostrarToast, notificarCambio } from "./modales.js";

const MAX_MS = 99 * 60000 + 59000;
const RADIO = 52;
const CIRCUNFERENCIA = 2 * Math.PI * RADIO;
const PREGUNTAS = [
  "¿Qué os gustaría cocinar juntos esta semana?",
  "Contad algo que os haya hecho sonreír hoy.",
  "¿Qué plan familiar os apetece hacer el próximo fin de semana?",
  "Elegid una canción para escuchar juntos.",
  "¿Qué cosa nueva os gustaría aprender en familia?",
  "¿Cuál ha sido vuestro momento favorito de hoy?",
  "Inventad un nombre divertido para la cena de esta noche."
];
let temporizador = null;
let duracionInicial = 5 * 60000;
let audio = null;
let intervaloPitidos = null;
let pitidos = 0;
let inicializado = false;
let diaCargado = "";

function hoyISO() {
  const fecha = new Date();
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;
}

function tiempo(ms) {
  const segundos = Math.max(0, Math.round(ms / 1000));
  return `${String(Math.floor(segundos / 60)).padStart(2, "0")}:${String(segundos % 60).padStart(2, "0")}`;
}

function restante() {
  if (!temporizador || temporizador.terminado) return 0;
  return temporizador.pausado
    ? temporizador.restanteMs
    : Math.max(0, temporizador.fin - Date.now());
}

function normalizar(valor) {
  if (!valor || typeof valor !== "object" ||
      !Number.isFinite(valor.totalMs) || valor.totalMs <= 0 || valor.totalMs > MAX_MS) return null;
  if (valor.terminado) {
    return { totalMs: valor.totalMs, fin: null, restanteMs: null, pausado: false, terminado: true };
  }
  if (valor.pausado && Number.isFinite(valor.restanteMs)) {
    return {
      totalMs: valor.totalMs,
      fin: null,
      restanteMs: Math.max(0, Math.min(valor.restanteMs, MAX_MS)),
      pausado: true,
      terminado: false
    };
  }
  if (Number.isFinite(valor.fin)) {
    return { totalMs: valor.totalMs, fin: valor.fin, restanteMs: null, pausado: false, terminado: false };
  }
  return null;
}

async function guardarTemporizador(valor) {
  await guardarAjuste("timer", valor);
  temporizador = normalizar(valor);
  pintarTemporizador();
  notificarCambio();
}

function pintarReloj() {
  const ahora = new Date();
  document.getElementById("hoy-reloj").textContent =
    ahora.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
  document.getElementById("hoy-fecha").innerHTML =
    `<span class="f-l1"><span class="f-dia">${escapar(ahora.toLocaleDateString("es-ES", { weekday: "long" }))}</span>
      <span class="f-num">${ahora.getDate()}</span></span>
     <span class="f-l2"><span class="f-mes">${escapar(ahora.toLocaleDateString("es-ES", { month: "long" }))}</span>
      <span class="f-anyo">${ahora.getFullYear()}</span></span>`;
  const inicioAnio = Date.UTC(ahora.getFullYear(), 0, 1);
  const hoyUtc = Date.UTC(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  const indice = Math.floor((hoyUtc - inicioAnio) / 86400000) % PREGUNTAS.length;
  document.getElementById("curio-texto").textContent = PREGUNTAS[indice];
  if (hoyISO() !== diaCargado) {
    diaCargado = hoyISO();
    notificarCambio();
  }
}

function ajustarPantallaGrande() {
  const overlay = document.getElementById("tm-grande");
  if (!overlay) return;
  const ajuste = overlay.querySelector(".tg-fit");
  if (!ajuste) return;
  const estilos = getComputedStyle(overlay);
  const anchoMaximo = overlay.clientWidth - parseFloat(estilos.paddingLeft) - parseFloat(estilos.paddingRight);
  if (anchoMaximo <= 0) return;
  ajuste.style.transform = "none";
  const ancho = ajuste.getBoundingClientRect().width;
  ajuste.style.transform = ancho > anchoMaximo ? `scale(${(anchoMaximo / ancho).toFixed(3)})` : "none";
}

function pintarTemporizador() {
  const tarjeta = document.getElementById("card-compra-hoy");
  const overlay = document.getElementById("tm-grande");
  tarjeta.classList.toggle("prestada", Boolean(temporizador));
  if (!temporizador) return;
  const restanteMs = restante();
  const porcentaje = Math.min(100, 100 * restanteMs / temporizador.totalMs);
  const anillo = document.getElementById("tg-fg");
  anillo.style.strokeDasharray = CIRCUNFERENCIA.toFixed(1);
  anillo.style.strokeDashoffset = (CIRCUNFERENCIA * (1 - porcentaje / 100)).toFixed(1);
  anillo.style.stroke = temporizador.terminado ? "var(--peligro)"
    : temporizador.pausado ? "#9aa8b6"
      : porcentaje <= 10 ? "var(--peligro)"
        : porcentaje <= 20 ? "var(--warn)" : "var(--ok)";
  document.getElementById("tg-num").textContent = temporizador.terminado ? "00:00" : tiempo(restanteMs);
  document.getElementById("tg-sub").textContent = temporizador.terminado
    ? `¡terminado! · era de ${tiempo(temporizador.totalMs)}`
    : temporizador.pausado
      ? `en pausa · de ${tiempo(temporizador.totalMs)}`
      : `de ${tiempo(temporizador.totalMs)} · termina a las ${horaCorta(temporizador.fin)}`;
  overlay.classList.toggle("fin", temporizador.terminado);
  overlay.classList.toggle("pausado", temporizador.pausado && !temporizador.terminado);
  overlay.title = temporizador.terminado
    ? "Temporizador terminado. Pulsa para silenciarlo."
    : temporizador.pausado
      ? `Temporizador en pausa · quedan ${tiempo(restanteMs)}`
      : `Temporizador en marcha · queda ${tiempo(restanteMs)}`;
  ajustarPantallaGrande();
}

function horaCorta(marca) {
  return new Date(marca).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
}

function asegurarAudio() {
  const ConstructorAudio = window.AudioContext || window.webkitAudioContext;
  if (!ConstructorAudio) {
    mostrarToast("El temporizador funcionará con aviso visual; el audio no está disponible.");
    return false;
  }
  try {
    if (!audio) audio = new ConstructorAudio();
    if (audio.state === "suspended") {
      void audio.resume()
        .then(() => {
          if (temporizador?.terminado) iniciarPitidos();
        })
        .catch((error) => mostrarToast(`No se pudo activar el aviso sonoro: ${error.message}`));
    }
    return true;
  } catch (error) {
    mostrarToast(`El aviso sonoro no está disponible: ${error.message}`);
    return false;
  }
}

function emitirPitido() {
  if (!audio) return false;
  try {
    const inicio = audio.currentTime;
    for (const desplazamiento of [0, 0.3]) {
      const oscilador = audio.createOscillator();
      const volumen = audio.createGain();
      oscilador.type = "sine";
      oscilador.frequency.value = 880;
      oscilador.connect(volumen);
      volumen.connect(audio.destination);
      volumen.gain.setValueAtTime(0.0001, inicio + desplazamiento);
      volumen.gain.exponentialRampToValueAtTime(0.4, inicio + desplazamiento + 0.02);
      volumen.gain.exponentialRampToValueAtTime(0.0001, inicio + desplazamiento + 0.22);
      oscilador.start(inicio + desplazamiento);
      oscilador.stop(inicio + desplazamiento + 0.25);
    }
    return true;
  } catch (error) {
    pararPitidos();
    mostrarToast(`No se pudo emitir el aviso sonoro: ${error.message}`);
    return false;
  }
}

function pararPitidos() {
  if (intervaloPitidos) window.clearInterval(intervaloPitidos);
  intervaloPitidos = null;
}

function iniciarPitidos() {
  pararPitidos();
  if (!audio || audio.state !== "running") {
    mostrarToast("Temporizador terminado; solo está disponible el aviso visual.");
    return;
  }
  if (!emitirPitido()) return;
  pitidos = 1;
  intervaloPitidos = window.setInterval(() => {
    pitidos++;
    if (pitidos > 80) {
      pararPitidos();
      return;
    }
    if (!emitirPitido()) pararPitidos();
  }, 1400);
}

function abrirModalFin() {
  if (!intervaloPitidos) iniciarPitidos();
  abrirModal({
    titulo: "¡Temporizador terminado!",
    cuerpo: `<div class="tm-pantalla tm-fin">00:00</div>
      <p class="mini" style="text-align:center">El temporizador de ${tiempo(temporizador?.totalMs || 0)} ha llegado a su fin.</p>`,
    botones: [
      { texto: "1 min más", accion: async () => {
        pararPitidos();
        await guardarTemporizador({
          totalMs: 60000,
          fin: Date.now() + 60000,
          restanteMs: null,
          pausado: false,
          terminado: false
        });
        cerrarModal();
        mostrarToast("Un minuto más");
      } },
      { texto: "Silenciar y quitar", clase: "primario", accion: async () => {
        pararPitidos();
        await guardarTemporizador(null);
        cerrarModal();
      } }
    ]
  });
}

function abrirModalEnMarcha() {
  const actual = temporizador;
  abrirModal({
    titulo: "Temporizador de cocina",
    cuerpo: `<div class="tm-pantalla"><span id="tm-display">${tiempo(restante())}</span></div>
      <div class="tm-estado" id="tm-estado">${actual.pausado ? "en pausa" : `en marcha · termina a las ${horaCorta(actual.fin)}`}</div>
      <p class="mini">La cuenta atrás sigue en la portada aunque cierres esta ventana.</p>`,
    botones: [
      { texto: "Cerrar", accion: cerrarModal },
      { texto: "+1 min", accion: sumarMinuto },
      actual.pausado
        ? { texto: "Reanudar", clase: "primario", accion: reanudar }
        : { texto: "Pausar", clase: "primario", accion: pausar },
      { texto: "Parar", clase: "peligro", accion: parar }
    ]
  });
}

function abrirModalConfiguracion() {
  asegurarAudio();
  if (temporizador?.terminado) {
    abrirModalFin();
    return;
  }
  if (temporizador) {
    abrirModalEnMarcha();
    return;
  }
  abrirModal({
    titulo: "Temporizador de cocina",
    cuerpo: `<div class="tm-pantalla"><span id="tm-display">${tiempo(duracionInicial)}</span></div>
      <div class="tm-estado">añade o quita minutos</div>
      <div class="tm-fila"><button class="btn" id="tm-menos" type="button">−1 min</button>
        <button class="btn" id="tm-reset" type="button">Reset</button>
        <button class="btn" id="tm-mas" type="button">+1 min</button></div>
      <div class="tm-presets">${[1, 3, 5, 10, 15, 30].map((minutos) =>
        `<button class="tm-preset" data-min="${minutos}" type="button">${minutos} min</button>`).join("")}</div>`,
    botones: [
      { texto: "Cancelar", accion: cerrarModal },
      { texto: "Iniciar", clase: "primario", accion: async () => {
        if (duracionInicial < 60000) {
          mostrarToast("Elige al menos un minuto.");
          return;
        }
        await guardarTemporizador({
          totalMs: duracionInicial,
          fin: Date.now() + duracionInicial,
          restanteMs: null,
          pausado: false,
          terminado: false
        });
        cerrarModal();
        mostrarToast(`Temporizador de ${tiempo(duracionInicial)} en marcha`);
      } }
    ]
  });
  const pintar = () => { document.getElementById("tm-display").textContent = tiempo(duracionInicial); };
  document.getElementById("tm-menos").addEventListener("click", () => {
    duracionInicial = Math.max(0, duracionInicial - 60000);
    pintar();
  });
  document.getElementById("tm-mas").addEventListener("click", () => {
    duracionInicial = Math.min(MAX_MS, duracionInicial + 60000);
    pintar();
  });
  document.getElementById("tm-reset").addEventListener("click", () => {
    duracionInicial = 0;
    pintar();
  });
  document.querySelectorAll(".tm-presets [data-min]").forEach((boton) => {
    boton.addEventListener("click", () => {
      duracionInicial = Number(boton.dataset.min) * 60000;
      pintar();
    });
  });
}

async function pausar() {
  if (!temporizador || temporizador.terminado || temporizador.pausado) return;
  await guardarTemporizador({
    ...temporizador,
    fin: null,
    restanteMs: Math.max(0, temporizador.fin - Date.now()),
    pausado: true
  });
  abrirModalEnMarcha();
}

async function reanudar() {
  if (!temporizador || temporizador.terminado || !temporizador.pausado) return;
  const nuevoFin = Date.now() + temporizador.restanteMs;
  await guardarTemporizador({
    ...temporizador,
    fin: nuevoFin,
    restanteMs: null,
    pausado: false
  });
  abrirModalEnMarcha();
}

async function sumarMinuto() {
  if (!temporizador || temporizador.terminado) return;
  const nuevoRestante = restante() + 60000;
  if (nuevoRestante > MAX_MS || temporizador.totalMs + 60000 > MAX_MS) {
    mostrarToast("El máximo es 99 min y 59 s.");
    return;
  }
  const cambios = temporizador.pausado
    ? { fin: null, restanteMs: nuevoRestante, pausado: true }
    : { fin: Date.now() + nuevoRestante, restanteMs: null, pausado: false };
  await guardarTemporizador({ ...temporizador, ...cambios, totalMs: temporizador.totalMs + 60000 });
  if (document.getElementById("tm-display")) abrirModalEnMarcha();
}

async function parar() {
  pararPitidos();
  await guardarTemporizador(null);
  cerrarModal();
  mostrarToast("Temporizador quitado");
}

async function terminar() {
  if (!temporizador || temporizador.terminado) return;
  const finalizado = {
    totalMs: temporizador.totalMs,
    fin: null,
    restanteMs: null,
    pausado: false,
    terminado: true
  };
  temporizador = finalizado;
  try {
    await guardarAjuste("timer", finalizado);
    pintarTemporizador();
    notificarCambio();
  } catch (error) {
    mostrarToast(`No se pudo guardar el fin del temporizador: ${error.message}`);
  }
  abrirModalFin();
}

function tickTemporizador() {
  if (!temporizador) return;
  if (temporizador.terminado) {
    if (intervaloPitidos && !document.getElementById("modal-fondo").classList.contains("abierto")) pararPitidos();
    return;
  }
  if (restante() <= 0) {
    void terminar();
    return;
  }
  pintarTemporizador();
  const display = document.getElementById("tm-display");
  if (display) display.textContent = tiempo(restante());
}

async function cargar() {
  temporizador = normalizar(await leerAjuste("timer"));
  if (temporizador && !temporizador.pausado && !temporizador.terminado &&
      temporizador.fin <= Date.now()) {
    temporizador = {
      totalMs: temporizador.totalMs,
      fin: null,
      restanteMs: null,
      pausado: false,
      terminado: true
    };
    await guardarAjuste("timer", temporizador);
  }
  pintarTemporizador();
}

export async function iniciarTemporizador() {
  if (inicializado) return;
  inicializado = true;
  document.getElementById("sup-hora").addEventListener("click", abrirModalConfiguracion);
  document.getElementById("sup-hora").addEventListener("keydown", (evento) => {
    if (evento.key === "Enter" || evento.key === " ") {
      evento.preventDefault();
      abrirModalConfiguracion();
    }
  });
  document.getElementById("tm-grande").addEventListener("click", (evento) => {
    evento.stopPropagation();
    abrirModalConfiguracion();
  });
  document.getElementById("tm-grande").addEventListener("keydown", (evento) => {
    if (evento.key === "Enter" || evento.key === " ") {
      evento.preventDefault();
      evento.stopPropagation();
      abrirModalConfiguracion();
    }
  });
  document.addEventListener("tablon:actualizar", () => {
    void cargar().catch((error) => mostrarToast(`No se pudo leer el temporizador: ${error.message}`));
  });
  window.addEventListener("resize", ajustarPantallaGrande);
  await cargar();
  diaCargado = hoyISO();
  pintarReloj();
  window.setInterval(pintarReloj, 20000);
  window.setInterval(tickTemporizador, 1000);
}
