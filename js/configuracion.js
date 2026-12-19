import config from "../config.ejemplo.js";
import {
  eliminarPersona,
  exportarDatos,
  guardarAjuste,
  importarDatos,
  leerAjuste,
  obtenerTodos
} from "./datos.js";
import { abrirModal, cerrarModal, confirmar, escapar, mostrarToast, notificarCambio } from "./modales.js";

const COLORES = ["#2f6fd3", "#188a4e", "#c77e11", "#7c4dbd", "#c23a3a", "#0f7f8c"];
let personas = [];
let inicializado = false;

function fechaNacimiento(persona) {
  return persona.cumple || persona.fecha || "";
}

function hoyLocal() {
  const hoy = new Date();
  return `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;
}

function edad(fecha) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return null;
  const nacimiento = new Date(`${fecha}T00:00:00`);
  if (Number.isNaN(nacimiento.getTime())) return null;
  const hoy = new Date();
  let resultado = hoy.getFullYear() - nacimiento.getFullYear();
  if (hoy.getMonth() < nacimiento.getMonth() ||
      (hoy.getMonth() === nacimiento.getMonth() && hoy.getDate() < nacimiento.getDate())) resultado--;
  return resultado;
}

function diasCumple(fecha) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return null;
  const nacimiento = new Date(`${fecha}T00:00:00`);
  if (Number.isNaN(nacimiento.getTime())) return null;
  const hoy = new Date();
  const proximo = new Date(hoy.getFullYear(), nacimiento.getMonth(), nacimiento.getDate());
  proximo.setHours(0, 0, 0, 0);
  const hoyLocal = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  if (proximo < hoyLocal) proximo.setFullYear(proximo.getFullYear() + 1);
  return Math.round((proximo - hoyLocal) / 86400000);
}

async function cargar() {
  personas = await leerAjuste("personas");
  if (!Array.isArray(personas)) personas = config.personas;
  const [eventos, items, metas] = await Promise.all([
    obtenerTodos("eventos"),
    obtenerTodos("items"),
    obtenerTodos("metas")
  ]);
  document.getElementById("resumen-datos").textContent =
    `Familia de ${personas.length} miembros · ${eventos.length} eventos · ${items.length} ${items.length === 1 ? "artículo" : "artículos"} de compra · ${metas.length} metas.`;
  renderizarFamilia();
}

function renderizarFamilia() {
  const lista = document.getElementById("fam-lista");
  lista.innerHTML = personas.map((persona) => {
    const cumple = fechaNacimiento(persona);
    const fechaLegible = cumple
      ? new Date(`${cumple}T00:00:00`).toLocaleDateString("es-ES")
      : "sin fecha de nacimiento";
    const edadPersona = edad(cumple);
    const dias = diasCumple(cumple);
    const detalle = edadPersona === null
      ? fechaLegible
      : `${fechaLegible} · ${edadPersona} años · ${dias === 0 ? "cumple hoy" : `cumple en ${dias} días`}`;
    const color = /^#[0-9a-f]{6}$/i.test(persona.color || "") ? persona.color : COLORES[0];
    return `<div class="fam-fila" data-fam="${escapar(String(persona.id))}">
      <span class="punto" style="background:${color}"></span>
      <span class="f-datos"><b>${escapar(persona.nombre)}</b> · ${escapar(detalle)}</span>
      <button class="btn-mini fam-editar" type="button" title="Editar miembro" aria-label="Editar ${escapar(persona.nombre)}">✎</button>
      <button class="btn-mini fam-x" type="button" title="Eliminar miembro" aria-label="Eliminar ${escapar(persona.nombre)}">✕</button>
    </div>`;
  }).join("") || '<p class="mini">Añade los miembros de la familia para asignarles eventos y metas.</p>';
}

function abrirFormularioPersona(persona = null) {
  const nuevo = !persona;
  const cumple = fechaNacimiento(persona || {});
  const color = /^#[0-9a-f]{6}$/i.test(persona?.color || "")
    ? persona.color
    : COLORES[personas.length % COLORES.length];
  abrirModal({
    titulo: nuevo ? "Añadir miembro" : "Editar miembro",
    cuerpo: `<label class="etq" for="fam-nombre">Nombre</label>
      <input class="aj-input" id="fam-nombre" maxlength="60" value="${escapar(persona?.nombre || "")}" placeholder="p. ej. Lucía">
      <label class="etq" for="fam-apodo">Nombre corto (opcional)</label>
      <input class="aj-input" id="fam-apodo" maxlength="30" value="${escapar(persona?.apodo || "")}" placeholder="p. ej. Lu">
      <label class="etq" for="fam-cumple">Fecha de nacimiento</label>
      <input class="aj-input" id="fam-cumple" type="date" max="${hoyLocal()}" value="${escapar(cumple)}">
      <label class="etq" for="fam-tipo">Tipo</label>
      <select class="aj-input" id="fam-tipo">
        <option value="adulto"${persona?.tipo !== "nino" ? " selected" : ""}>Adulto</option>
        <option value="nino"${persona?.tipo === "nino" ? " selected" : ""}>Niño/a</option>
      </select>
      <label class="etq" for="fam-color">Color</label>
      <input class="aj-input" id="fam-color" type="color" value="${color}">
      <label class="check"><input id="fam-puntos" type="checkbox"${persona?.puntos ? " checked" : ""}> Participa en el sistema de puntos</label>`,
    botones: [
      { texto: "Cancelar", accion: cerrarModal },
      { texto: "Guardar", clase: "primario", accion: async () => {
        const formulario = document.getElementById("modal");
        const nombre = formulario.querySelector("#fam-nombre").value.trim();
        const fecha = formulario.querySelector("#fam-cumple").value;
        if (!nombre || !fecha || fecha > hoyLocal()) {
          mostrarToast("Indica un nombre y una fecha de nacimiento válida.");
          return;
        }
        const actualizadas = [...personas];
        const cambios = {
          nombre,
          apodo: formulario.querySelector("#fam-apodo").value.trim() || nombre,
          cumple: fecha,
          tipo: formulario.querySelector("#fam-tipo").value,
          color: formulario.querySelector("#fam-color").value,
          puntos: formulario.querySelector("#fam-puntos").checked
        };
        if (persona) {
          const indice = actualizadas.findIndex((item) => String(item.id) === String(persona.id));
          if (indice < 0) throw new Error("El miembro ya no existe.");
          actualizadas[indice] = { ...persona, ...cambios };
        } else {
          let id;
          do {
            id = `persona-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
          } while (actualizadas.some((item) => String(item.id) === id));
          actualizadas.push({
            id,
            ...cambios
          });
        }
        try {
          await guardarAjuste("personas", actualizadas);
          cerrarModal();
          mostrarToast(nuevo ? "Miembro añadido" : "Miembro actualizado");
          notificarCambio();
        } catch (error) {
          mostrarToast(`No se pudo guardar el miembro: ${error.message}`);
        }
      } }
    ]
  });
}

async function exportarCopia() {
  const estado = document.getElementById("copia-status");
  try {
    const datos = await exportarDatos();
    const archivo = new Blob([JSON.stringify(datos, null, 2)], {
      type: "application/json;charset=utf-8"
    });
    const url = URL.createObjectURL(archivo);
    const enlace = document.createElement("a");
    const fecha = new Date();
    enlace.href = url;
    enlace.download = `tablon-familiar-${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}.json`;
    enlace.hidden = true;
    document.body.append(enlace);
    enlace.click();
    enlace.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    estado.textContent = "Copia JSON descargada.";
  } catch (error) {
    estado.textContent = `No se pudo exportar la copia: ${error.message}`;
  }
}

function leerArchivo(archivo) {
  return new Promise((resolve, reject) => {
    const lector = new FileReader();
    lector.onload = () => resolve(String(lector.result));
    lector.onerror = () => reject(lector.error || new Error("No se pudo leer el archivo."));
    lector.onabort = () => reject(new Error("La lectura del archivo se ha cancelado."));
    lector.readAsText(archivo, "UTF-8");
  });
}

async function importarCopia(archivo) {
  const estado = document.getElementById("copia-status");
  try {
    const documento = JSON.parse(await leerArchivo(archivo));
    const almacenes = documento?.data;
    if (!documento || !almacenes || !Array.isArray(almacenes.ajustes) ||
        !Array.isArray(almacenes.eventos) || !Array.isArray(almacenes.items) ||
        !Array.isArray(almacenes.metas)) {
      throw new Error("El archivo no tiene el formato de copia JSON del Tablón.");
    }
    const resumen = `La copia contiene ${almacenes.ajustes.length} ajustes, ${almacenes.eventos.length} eventos, ${almacenes.items.length} ${almacenes.items.length === 1 ? "artículo" : "artículos"} y ${almacenes.metas.length} metas.`;
    if (!await confirmar("Importar copia de seguridad", `${resumen} Se reemplazarán los datos actuales.`, "Reemplazar datos")) return;
    await importarDatos(documento);
    estado.textContent = "Copia importada correctamente.";
    mostrarToast("Datos importados correctamente");
    notificarCambio();
  } catch (error) {
    estado.textContent = `No se pudo importar la copia: ${error.message}`;
  }
}

export async function iniciarConfiguracion() {
  if (inicializado) return;
  inicializado = true;
  document.getElementById("fam-nueva").addEventListener("click", () => abrirFormularioPersona());
  document.getElementById("fam-lista").addEventListener("click", async (evento) => {
    const fila = evento.target.closest("[data-fam]");
    if (!fila) return;
    const persona = personas.find((item) => String(item.id) === fila.dataset.fam);
    if (!persona) return;
    if (evento.target.closest(".fam-editar")) {
      abrirFormularioPersona(persona);
      return;
    }
    if (!evento.target.closest(".fam-x")) return;
    try {
      const [metas, eventos] = await Promise.all([obtenerTodos("metas"), obtenerTodos("eventos")]);
      const metasPersona = metas.filter((meta) => String(meta.miembro) === String(persona.id));
      const eventosPersona = eventos.filter((item) => String(item.miembro) === String(persona.id));
      const detalle = `¿Eliminar a ${persona.nombre}? Se quitarán ${metasPersona.length} metas y ${eventosPersona.length} eventos pasarán a toda la familia.`;
      if (!await confirmar("Eliminar miembro", detalle)) return;
      await eliminarPersona(String(persona.id));
      mostrarToast("Miembro eliminado");
      notificarCambio();
    } catch (error) {
      mostrarToast(`No se pudo eliminar el miembro: ${error.message}`);
    }
  });
  document.getElementById("btn-exportar").addEventListener("click", () => void exportarCopia());
  document.getElementById("btn-importar").addEventListener("click", () => {
    document.getElementById("inp-importar").click();
  });
  document.getElementById("inp-importar").addEventListener("change", async (evento) => {
    const archivo = evento.target.files[0];
    evento.target.value = "";
    if (archivo) await importarCopia(archivo);
  });
  document.addEventListener("tablon:actualizar", () => {
    void cargar().catch((error) => mostrarToast(`No se pudieron actualizar los ajustes: ${error.message}`));
  });
  await cargar();
}
