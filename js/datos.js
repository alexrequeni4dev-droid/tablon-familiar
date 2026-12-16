import config from "../config.ejemplo.js";

const DATABASE_NAME = "tablon-familiar";
const DATABASE_VERSION = 1;
const STORE_DEFINITIONS = {
  eventos: { keyPath: "id", autoIncrement: true },
  items: { keyPath: "id", autoIncrement: true },
  metas: { keyPath: "id", autoIncrement: true },
  ajustes: { keyPath: "clave" }
};
const STORE_NAMES = Object.keys(STORE_DEFINITIONS);
let databasePromise;

export function abrirBase() {
  if (databasePromise) return databasePromise;

  let request;
  try {
    request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
  } catch (error) {
    return Promise.reject(error);
  }

  let blocked = false;
  const opening = new Promise((resolve, reject) => {
    request.onupgradeneeded = () => {
      const database = request.result;
      for (const [name, definition] of Object.entries(STORE_DEFINITIONS)) {
        if (!database.objectStoreNames.contains(name)) {
          database.createObjectStore(name, definition);
        }
      }
    };
    request.onblocked = () => {
      blocked = true;
      reject(new Error("Cierra otras pestañas del Tablón y vuelve a cargar."));
    };
    request.onerror = () => {
      reject(request.error || new Error("No se pudo abrir la base de datos local."));
    };
    request.onsuccess = () => {
      if (blocked) {
        request.result.close();
        return;
      }
      const database = request.result;
      database.onversionchange = () => {
        database.close();
        databasePromise = null;
      };
      resolve(database);
    };
  });

  databasePromise = opening;
  opening.then(null, () => {
    if (databasePromise === opening) databasePromise = null;
  });
  return opening;
}

function comprobarAlmacen(nombre) {
  if (!STORE_NAMES.includes(nombre)) {
    throw new Error(`Almacén IndexedDB desconocido: ${nombre}`);
  }
}

function ejecutarSolicitud(nombre, modo, crearSolicitud) {
  comprobarAlmacen(nombre);
  return abrirBase().then((database) => new Promise((resolve, reject) => {
    const transaction = database.transaction(nombre, modo);
    let resultado;
    let finalizada = false;
    const fallar = (error) => {
      if (finalizada) return;
      finalizada = true;
      reject(error);
    };

    transaction.oncomplete = () => {
      if (finalizada) return;
      finalizada = true;
      resolve(resultado);
    };
    transaction.onerror = () => {
      fallar(transaction.error || new Error("Falló una operación con datos locales."));
    };
    transaction.onabort = () => {
      fallar(transaction.error || new Error("Se canceló una operación con datos locales."));
    };

    try {
      const request = crearSolicitud(transaction.objectStore(nombre));
      request.onsuccess = () => {
        resultado = request.result;
      };
      request.onerror = () => {
        fallar(request.error || new Error("Falló una solicitud a IndexedDB."));
      };
    } catch (error) {
      transaction.abort();
      fallar(error);
    }
  }));
}

export function obtenerTodos(nombre) {
  return ejecutarSolicitud(nombre, "readonly", (store) => store.getAll());
}

export function obtenerRegistro(nombre, clave) {
  return ejecutarSolicitud(nombre, "readonly", (store) => store.get(clave));
}

export function agregarRegistro(nombre, registro) {
  return ejecutarSolicitud(nombre, "readwrite", (store) => store.add(registro));
}

export function guardarRegistro(nombre, registro) {
  return ejecutarSolicitud(nombre, "readwrite", (store) => store.put(registro));
}

export function eliminarRegistro(nombre, clave) {
  return ejecutarSolicitud(nombre, "readwrite", (store) => store.delete(clave));
}

export async function leerAjuste(clave) {
  const registro = await obtenerRegistro("ajustes", clave);
  return registro ? registro.valor : undefined;
}

export async function leerAjustes() {
  const registros = await obtenerTodos("ajustes");
  return registros.reduce((ajustes, registro) => {
    ajustes[registro.clave] = registro.valor;
    return ajustes;
  }, {});
}

export function guardarAjuste(clave, valor) {
  if (typeof clave !== "string" || !clave) {
    return Promise.reject(new Error("La clave del ajuste no puede estar vacía."));
  }
  return guardarRegistro("ajustes", { clave, valor });
}

export async function prepararBase() {
  const database = await abrirBase();
  const valoresPorDefecto = [
    { clave: "casa", valor: config.casa },
    { clave: "personas", valor: config.personas },
    { clave: "clima", valor: config.clima },
    { clave: "tareas", valor: [] },
    { clave: "premios", valor: [] },
    {
      clave: "puntos",
      valor: {
        reinicio: "domingo",
        saldo: config.personas.reduce((saldo, persona) => {
          if (persona.puntos) saldo[persona.id] = 0;
          return saldo;
        }, {})
      }
    }
  ];

  await new Promise((resolve, reject) => {
    const transaction = database.transaction("ajustes", "readwrite");
    const store = transaction.objectStore("ajustes");
    let failure;
    const request = store.getAll();

    request.onsuccess = () => {
      const existing = new Set(request.result.map((record) => record.clave));
      for (const setting of valoresPorDefecto) {
        if (!existing.has(setting.clave)) store.add(setting);
      }
    };
    request.onerror = () => {
      failure = request.error || new Error("No se pudieron leer los ajustes locales.");
    };
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(failure || transaction.error ||
      new Error("No se pudieron preparar los ajustes locales."));
    transaction.onabort = () => reject(failure || transaction.error ||
      new Error("Se canceló la preparación de los ajustes locales."));
  });
}

function mutarMeta(clave, cambios) {
  return abrirBase().then((database) => new Promise((resolve, reject) => {
    const transaction = database.transaction(["metas", "ajustes"], "readwrite");
    const metas = transaction.objectStore("metas");
    const ajustes = transaction.objectStore("ajustes");
    let resultado;
    let failure;
    let finalizada = false;
    const fallar = (error) => {
      if (finalizada) return;
      finalizada = true;
      reject(error);
    };

    transaction.oncomplete = () => {
      if (finalizada) return;
      finalizada = true;
      resolve(resultado);
    };
    transaction.onerror = () => {
      fallar(failure || transaction.error || new Error("No se pudo actualizar la meta."));
    };
    transaction.onabort = () => {
      fallar(failure || transaction.error || new Error("Se canceló la actualización de la meta."));
    };

    const request = metas.get(clave);
    request.onsuccess = () => {
      const meta = request.result;
      if (!meta) {
        failure = new Error("La meta ya no existe.");
        transaction.abort();
        return;
      }

      const estabaHecha = Boolean(meta.hecha);
      const eliminar = cambios.eliminar === true;
      const hecha = eliminar ? false : cambios.hecha;
      const deltaPuntos = estabaHecha === hecha ? 0 :
        (hecha ? 1 : -1) * Math.max(0, Number(meta.puntos) || 0);

      if (eliminar) {
        metas.delete(clave);
      } else if (estabaHecha !== hecha) {
        resultado = { ...meta, hecha };
        metas.put(resultado);
      } else {
        resultado = meta;
      }

      if (deltaPuntos === 0) return;
      const puntosRequest = ajustes.get("puntos");
      puntosRequest.onsuccess = () => {
        const registro = puntosRequest.result || {
          clave: "puntos",
          valor: { reinicio: "domingo", saldo: {} }
        };
        const valor = registro.valor || { reinicio: "domingo", saldo: {} };
        const saldo = { ...(valor.saldo || {}) };
        const actual = Number(saldo[meta.miembro]) || 0;
        saldo[meta.miembro] = Math.max(0, actual + deltaPuntos);
        ajustes.put({ ...registro, valor: { ...valor, saldo } });
      };
    };
  }));
}

export function cambiarEstadoMeta(clave, hecha) {
  if (typeof hecha !== "boolean") {
    return Promise.reject(new Error("El estado de la meta debe ser verdadero o falso."));
  }
  return mutarMeta(clave, { hecha });
}

export function eliminarMeta(clave) {
  return mutarMeta(clave, { eliminar: true });
}

function validarDocumento(documento) {
  if (!documento || documento.version !== DATABASE_VERSION ||
      !documento.data || typeof documento.data !== "object" || Array.isArray(documento.data)) {
    throw new Error("El archivo no es una copia JSON compatible del Tablón.");
  }

  const datos = {};
  for (const nombre of STORE_NAMES) {
    const registros = documento.data[nombre];
    if (!Array.isArray(registros)) {
      throw new Error(`La copia no contiene una lista válida para «${nombre}».`);
    }
    const claves = new Set();
    datos[nombre] = registros.map((registro) => {
      if (!registro || typeof registro !== "object" || Array.isArray(registro)) {
        throw new Error(`La copia contiene un registro inválido en «${nombre}».`);
      }
      if (nombre === "ajustes") {
        if (typeof registro.clave !== "string" || !registro.clave ||
            !Object.prototype.hasOwnProperty.call(registro, "valor")) {
          throw new Error("La copia contiene un ajuste sin clave o valor.");
        }
        if (claves.has(registro.clave)) {
          throw new Error(`La copia repite el ajuste «${registro.clave}».`);
        }
        claves.add(registro.clave);
      }
      if (nombre === "metas" && registro.puntos !== undefined &&
          (!Number.isFinite(registro.puntos) || registro.puntos < 0)) {
        throw new Error("La copia contiene puntos inválidos en una meta.");
      }
      return registro;
    });
  }
  return datos;
}

export async function exportarDatos() {
  const data = {};
  for (const nombre of STORE_NAMES) {
    data[nombre] = await obtenerTodos(nombre);
  }
  return {
    version: DATABASE_VERSION,
    generado: new Date().toISOString(),
    data
  };
}

export async function importarDatos(documento) {
  const datos = validarDocumento(documento);
  const database = await abrirBase();
  await new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAMES, "readwrite");
    let failure;
    for (const nombre of STORE_NAMES) {
      const store = transaction.objectStore(nombre);
      store.clear();
      for (const registro of datos[nombre]) store.put(registro);
    }
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(failure || transaction.error ||
      new Error("No se pudo importar la copia."));
    transaction.onabort = () => reject(failure || transaction.error ||
      new Error("Se canceló la importación de la copia."));
  });
}
