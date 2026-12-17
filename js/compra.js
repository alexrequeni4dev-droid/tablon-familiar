import { agregarRegistro, eliminarRegistro, obtenerTodos, guardarRegistro } from "./datos.js";

let articulos = [];

function actualizarEstado(mensaje, error = false) {
  const estado = document.getElementById("compra-estado");
  estado.textContent = mensaje;
  estado.classList.toggle("error", error);
}

function crearArticulo(articulo) {
  const fila = document.createElement("li");
  fila.className = "fila-compra";
  if (articulo.comprado) fila.classList.add("comprado");

  const label = document.createElement("label");
  label.className = "articulo-label";
  const check = document.createElement("input");
  check.type = "checkbox";
  check.checked = Boolean(articulo.comprado);
  check.dataset.id = String(articulo.id);
  check.setAttribute("aria-label", `Marcar ${articulo.nombre} como comprado`);
  const nombre = document.createElement("span");
  nombre.className = "articulo-nombre";
  nombre.textContent = articulo.nombre;
  const cantidad = document.createElement("span");
  cantidad.className = "articulo-cantidad";
  cantidad.textContent = articulo.cantidad ? `× ${articulo.cantidad}` : "";
  label.append(check, nombre, cantidad);

  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "boton-eliminar";
  boton.dataset.id = String(articulo.id);
  boton.setAttribute("aria-label", `Eliminar ${articulo.nombre}`);
  boton.textContent = "Eliminar";
  fila.append(label, boton);
  return fila;
}

function renderizar() {
  const pendientes = articulos.filter((articulo) => !articulo.comprado);
  const contador = String(pendientes.length);
  const resumen = document.getElementById("contador-compra");
  resumen.textContent = contador;
  resumen.setAttribute(
    "aria-label",
    `${contador} ${pendientes.length === 1 ? "artículo pendiente" : "artículos pendientes"}`
  );
  const insignia = document.getElementById("nav-contador-compra");
  insignia.textContent = contador;
  insignia.setAttribute(
    "aria-label",
    `${contador} ${pendientes.length === 1 ? "artículo pendiente" : "artículos pendientes"}`
  );
  const lista = document.getElementById("lista-compra");
  const ordenados = [...articulos].sort((a, b) =>
    Number(Boolean(a.comprado)) - Number(Boolean(b.comprado)) ||
    a.nombre.localeCompare(b.nombre, "es")
  );
  if (!ordenados.length) {
    const vacio = document.createElement("li");
    vacio.className = "mensaje-vacio";
    vacio.textContent = "La lista está vacía. Añade el primer artículo.";
    lista.replaceChildren(vacio);
    return;
  }
  lista.replaceChildren(...ordenados.map(crearArticulo));
}

export async function iniciarCompra() {
  const form = document.getElementById("form-item");
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    actualizarEstado("");
    const datos = new FormData(form);
    const nombre = String(datos.get("nombre")).trim();
    const cantidad = String(datos.get("cantidad")).trim() || "1";
    if (!nombre) {
      actualizarEstado("Escribe el nombre del artículo.", true);
      return;
    }
    try {
      await agregarRegistro("items", {
        nombre,
        comprado: false,
        cantidad,
        categoria: "super"
      });
      form.reset();
      document.getElementById("item-cantidad").value = "1";
      articulos = await obtenerTodos("items");
      renderizar();
      document.getElementById("item-nombre").focus();
    } catch (error) {
      actualizarEstado(`No se pudo añadir el artículo: ${error.message}`, true);
    }
  });

  const lista = document.getElementById("lista-compra");
  lista.addEventListener("change", async (event) => {
    const check = event.target.closest("input[type=checkbox][data-id]");
    if (!check) return;
    const articulo = articulos.find((item) => item.id === Number(check.dataset.id));
    if (!articulo) return;
    try {
      await guardarRegistro("items", { ...articulo, comprado: check.checked });
      articulos = await obtenerTodos("items");
      renderizar();
    } catch (error) {
      check.checked = !check.checked;
      actualizarEstado(`No se pudo actualizar el artículo: ${error.message}`, true);
    }
  });

  lista.addEventListener("click", async (event) => {
    const boton = event.target.closest("button[data-id]");
    if (!boton) return;
    try {
      await eliminarRegistro("items", Number(boton.dataset.id));
      articulos = await obtenerTodos("items");
      renderizar();
    } catch (error) {
      actualizarEstado(`No se pudo eliminar el artículo: ${error.message}`, true);
    }
  });

  articulos = await obtenerTodos("items");
  renderizar();
}
