import { agregarRegistro, eliminarRegistro, eliminarRegistros, guardarRegistro, obtenerTodos } from "./datos.js";
import { confirmar, escapar, mostrarToast, notificarCambio } from "./modales.js";

let articulos = [];
let inicializado = false;

function actualizarBadge() {
  const pendientes = articulos.filter((articulo) => !articulo.comprado).length;
  document.getElementById("badge-compra").textContent = pendientes ? String(pendientes) : "";
}

function renderizarPortada() {
  const pendientes = articulos.filter((articulo) => !articulo.comprado);
  const resumen = document.getElementById("hoy-compra-sub");
  resumen.textContent = pendientes.length
    ? `${pendientes.length} pendiente${pendientes.length === 1 ? "" : "s"}`
    : "al día";
  document.getElementById("hoy-compra").innerHTML =
    `<div class="res-num">${pendientes.length} <small>de ${articulos.length} artículos</small></div>
     <div class="res-items">${pendientes.slice(0, 4).map((articulo) =>
       `<span>· ${escapar(articulo.nombre)}${articulo.cantidad ? ` × ${escapar(articulo.cantidad)}` : ""}</span>`
     ).join("") || '<span class="mini">Lista vacía</span>'}</div>
     <div class="res-pie">Ver la lista completa</div>`;
}

function renderizarLista() {
  const pendientes = articulos.filter((articulo) => !articulo.comprado);
  const comprados = articulos.filter((articulo) => articulo.comprado);
  document.getElementById("compra-sub").textContent =
    `${pendientes.length} pendiente${pendientes.length === 1 ? "" : "s"} · ${comprados.length} comprado${comprados.length === 1 ? "" : "s"}`;
  const ordenados = [...articulos].sort((a, b) =>
    Number(Boolean(a.comprado)) - Number(Boolean(b.comprado)) ||
    String(a.nombre).localeCompare(String(b.nombre), "es")
  );
  document.getElementById("compra-pend").innerHTML = ordenados.length
    ? ordenados.map((articulo) => `<div class="item${articulo.comprado ? " hecha" : ""}" data-item="${articulo.id}">
        <input type="checkbox" ${articulo.comprado ? "checked" : ""} aria-label="Marcar ${escapar(articulo.nombre)} como comprado">
        <span class="nombre">${escapar(articulo.nombre)}${articulo.cantidad ? ` <small>× ${escapar(articulo.cantidad)}</small>` : ""}</span>
        <button class="quitar" type="button" title="Quitar de la lista" aria-label="Quitar ${escapar(articulo.nombre)}">✕</button>
      </div>`).join("")
    : '<p class="mini" style="padding:.5rem 0">La lista está vacía. Añade el primer artículo.</p>';
  renderizarPortada();
  actualizarBadge();
}

async function cargar() {
  articulos = await obtenerTodos("items");
  renderizarLista();
}

async function cambiarEstado(elemento) {
  const fila = elemento.closest("[data-item]");
  const articulo = articulos.find((item) => String(item.id) === fila?.dataset.item);
  if (!articulo) return;
  try {
    await guardarRegistro("items", { ...articulo, comprado: elemento.checked });
    await cargar();
    notificarCambio();
  } catch (error) {
    elemento.checked = !elemento.checked;
    mostrarToast(`No se pudo actualizar el artículo: ${error.message}`);
  }
}

async function eliminarDesdeLista(elemento) {
  const fila = elemento.closest("[data-item]");
  const articulo = articulos.find((item) => String(item.id) === fila?.dataset.item);
  if (!articulo) return;
  try {
    await eliminarRegistro("items", articulo.id);
    mostrarToast("Artículo quitado de la lista");
    notificarCambio();
  } catch (error) {
    mostrarToast(`No se pudo eliminar el artículo: ${error.message}`);
  }
}

async function anadirArticulo() {
  const input = document.getElementById("compra-nuevo");
  const nombre = input.value.trim();
  if (!nombre) {
    mostrarToast("Escribe el nombre del artículo.");
    input.focus();
    return;
  }
  try {
    await agregarRegistro("items", {
      nombre,
      comprado: false,
      cantidad: "1",
      categoria: "super"
    });
    input.value = "";
    mostrarToast("Artículo añadido");
    notificarCambio();
    input.focus();
  } catch (error) {
    mostrarToast(`No se pudo añadir el artículo: ${error.message}`);
  }
}

export async function iniciarCompra() {
  if (inicializado) return;
  inicializado = true;
  document.getElementById("compra-anadir").addEventListener("click", () => void anadirArticulo());
  document.getElementById("compra-nuevo").addEventListener("keydown", (evento) => {
    if (evento.key === "Enter") {
      evento.preventDefault();
      void anadirArticulo();
    }
  });
  document.getElementById("compra-pend").addEventListener("change", (evento) => {
    if (evento.target.matches("input[type=checkbox]")) void cambiarEstado(evento.target);
  });
  document.getElementById("compra-pend").addEventListener("click", (evento) => {
    const boton = evento.target.closest(".quitar");
    if (boton) void eliminarDesdeLista(boton);
  });
  document.getElementById("compra-vaciar-hechos").addEventListener("click", async () => {
    const hechos = articulos.filter((articulo) => articulo.comprado);
    if (!hechos.length) {
      mostrarToast("No hay artículos comprados que vaciar.");
      return;
    }
    if (!await confirmar("Vaciar comprados", `Se quitarán ${hechos.length} artículos ya comprados.`)) return;
    try {
      await eliminarRegistros("items", hechos.map((articulo) => articulo.id));
      mostrarToast("Comprados vaciados");
      notificarCambio();
    } catch (error) {
      mostrarToast(`No se pudieron vaciar los artículos: ${error.message}`);
    }
  });
  document.getElementById("compra-vaciar-todo").addEventListener("click", async () => {
    if (!articulos.length) {
      mostrarToast("La lista ya está vacía.");
      return;
    }
    if (!await confirmar("Vaciar toda la lista", "Se quitarán todos los artículos, comprados y pendientes.")) return;
    try {
      await eliminarRegistros("items", articulos.map((articulo) => articulo.id));
      mostrarToast("Lista vaciada");
      notificarCambio();
    } catch (error) {
      mostrarToast(`No se pudo vaciar la lista: ${error.message}`);
    }
  });
  document.addEventListener("tablon:actualizar", () => {
    void cargar().catch((error) => mostrarToast(`No se pudo actualizar la compra: ${error.message}`));
  });
  await cargar();
}
