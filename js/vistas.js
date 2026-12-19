import { prepararBase } from "./datos.js";
import { iniciarAgenda } from "./agenda.js";
import { iniciarCompra } from "./compra.js";
import { iniciarMetas } from "./metas.js";
import { iniciarConfiguracion } from "./configuracion.js";
import { iniciarClima } from "./clima.js";
import { iniciarTemporizador } from "./temporizador.js";
import { notificarCambio } from "./modales.js";

function navegar(vista) {
  const seccion = document.getElementById(`v-${vista}`);
  if (!seccion) return;
  document.querySelectorAll(".vista").forEach((elemento) => {
    elemento.classList.toggle("activa", elemento === seccion);
  });
  document.querySelectorAll(".nav-btn").forEach((boton) => {
    const activa = boton.dataset.view === vista;
    boton.classList.toggle("activa", activa);
    boton.setAttribute("aria-current", activa ? "page" : "false");
  });
  notificarCambio();
}

function iniciarNavegacion() {
  document.querySelectorAll(".nav-btn").forEach((boton) => {
    boton.addEventListener("click", () => navegar(boton.dataset.view));
  });
  document.addEventListener("click", (evento) => {
    const destino = evento.target.closest("[data-nav]");
    if (destino) navegar(destino.dataset.nav);
  });
  document.addEventListener("keydown", (evento) => {
    if ((evento.key === "Enter" || evento.key === " ") &&
        evento.target.matches("[data-nav][role='button']")) {
      evento.preventDefault();
      navegar(evento.target.dataset.nav);
    }
  });
  document.querySelectorAll("[data-nav][role='button']").forEach((elemento) => {
    elemento.setAttribute("tabindex", "0");
  });
}

async function iniciarTablon() {
  const estado = document.getElementById("estado-aplicacion");
  try {
    await prepararBase();
    await Promise.all([
      iniciarAgenda(),
      iniciarCompra(),
      iniciarMetas(),
      iniciarConfiguracion(),
      iniciarClima(),
      iniciarTemporizador()
    ]);
    iniciarNavegacion();
    estado.textContent = "Datos guardados de forma local en esta tablet.";
    notificarCambio();
  } catch (error) {
    estado.textContent = `No se pudo iniciar el tablón: ${error.message}`;
    estado.classList.add("error");
  }
}

void iniciarTablon();
