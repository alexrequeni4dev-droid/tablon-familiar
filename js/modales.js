const fondo = document.getElementById("modal-fondo");
const modal = document.getElementById("modal");
const toastElemento = document.getElementById("toast");
let toastTimer;
let cancelarConfirmacion = null;

export function abrirModal({ titulo, cuerpo, botones }) {
  if (cancelarConfirmacion) cancelarConfirmacion();
  const cabecera = document.createElement("div");
  cabecera.className = "m-cab";
  cabecera.textContent = titulo;
  const contenido = document.createElement("div");
  contenido.className = "m-cuerpo";
  contenido.innerHTML = cuerpo;
  const pie = document.createElement("div");
  pie.className = "m-pie";

  for (const opcion of botones) {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = `btn ${opcion.clase || ""}`.trim();
    boton.textContent = opcion.texto;
    boton.addEventListener("click", async () => {
      boton.disabled = true;
      try {
        await opcion.accion();
      } catch (error) {
        mostrarToast(`No se pudo completar la acción: ${error.message}`);
      } finally {
        boton.disabled = false;
      }
    });
    pie.append(boton);
  }

  modal.replaceChildren(cabecera, contenido, pie);
  fondo.classList.add("abierto");
}

export function cerrarModal() {
  if (cancelarConfirmacion) {
    const cancelar = cancelarConfirmacion;
    cancelarConfirmacion = null;
    cancelar();
    return;
  }
  vaciarModal();
}

function vaciarModal() {
  fondo.classList.remove("abierto");
  modal.replaceChildren();
}

export function confirmar(titulo, texto, aceptar = "Aceptar") {
  return new Promise((resolve) => {
    let resuelta = false;
    const finalizar = (resultado) => {
      if (resuelta) return;
      resuelta = true;
      cancelarConfirmacion = null;
      vaciarModal();
      resolve(resultado);
    };
    abrirModal({
      titulo,
      cuerpo: `<p>${escapar(texto)}</p>`,
      botones: [
        { texto: "Cancelar", accion: () => finalizar(false) },
        { texto: aceptar, clase: "peligro", accion: () => finalizar(true) }
      ]
    });
    cancelarConfirmacion = () => finalizar(false);
  });
}

export function mostrarToast(mensaje) {
  toastElemento.textContent = mensaje;
  toastElemento.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastElemento.classList.remove("visible"), 2600);
}

export function notificarCambio() {
  document.dispatchEvent(new Event("tablon:actualizar"));
}

export function escapar(valor) {
  return String(valor ?? "").replace(/[&<>"']/g, (caracter) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[caracter]);
}

fondo.addEventListener("click", (evento) => {
  if (evento.target === fondo) cerrarModal();
});

document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape" && fondo.classList.contains("abierto")) cerrarModal();
});
