import config from "../config.ejemplo.js";
import { guardarAjuste, leerAjuste } from "./datos.js";
import { escapar, mostrarToast } from "./modales.js";

const REFRESH_INTERVAL_MS = 30 * 60 * 1000;
const DEMO = {
  temp: 16,
  code: 2,
  tmax: 19,
  tmin: 9,
  lluvia: 35,
  aqi: null,
  esDia: true,
  dias: [
    { code: 2, tmax: 19, tmin: 9, lluvia: 35 },
    { code: 3, tmax: 18, tmin: 8, lluvia: 40 },
    { code: 61, tmax: 16, tmin: 9, lluvia: 80 },
    { code: 1, tmax: 17, tmin: 7, lluvia: 10 },
    { code: 0, tmax: 20, tmin: 8, lluvia: 5 }
  ]
};
const DESCRIPCIONES = new Map([
  [0, "Despejado"], [1, "Mayormente despejado"], [2, "Parcialmente nublado"], [3, "Nublado"],
  [45, "Niebla"], [48, "Niebla engelante"], [51, "Llovizna ligera"], [53, "Llovizna moderada"],
  [55, "Llovizna intensa"], [56, "Llovizna engelante"], [57, "Llovizna engelante intensa"],
  [61, "Lluvia ligera"], [63, "Lluvia moderada"], [65, "Lluvia intensa"], [66, "Lluvia engelante"],
  [67, "Lluvia engelante intensa"], [71, "Nieve ligera"], [73, "Nieve moderada"], [75, "Nieve intensa"],
  [77, "Granizo menudo"], [80, "Chubascos ligeros"], [81, "Chubascos moderados"], [82, "Chubascos intensos"],
  [85, "Chubascos de nieve"], [86, "Chubascos de nieve intensos"], [95, "Tormenta"],
  [96, "Tormenta con granizo"], [99, "Tormenta intensa con granizo"]
]);
const ICONS = {
  sun: '<circle cx="12" cy="12" r="4.3"/><path d="M12 2.4v2.1M12 19.5v2.1M2.4 12h2.1M19.5 12h2.1M5.1 5.1l1.5 1.5M17.4 17.4l1.5 1.5M5.1 18.9l1.5-1.5M17.4 6.6l1.5-1.5"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
  partly: '<path d="M12 2v2M4.9 4.9l1.4 1.4M20 12h2"/><path d="M15.95 12.65a4 4 0 0 0-5.93-4.13"/><path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z"/>',
  rain: '<path d="M17.5 16H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/><path d="m8 18.5-1 2m6-2-1 2m6-2-1 2"/>',
  snow: '<path d="M17.5 16H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/><path d="M8 19v3m-1.5-1.5h3m5-1.5v3m-1.5-1.5h3"/>',
  storm: '<path d="M17.5 16H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/><path d="m13 17-3 4h3l-1 3"/>',
  fog: '<path d="M17.5 15H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/><path d="M5 18h14M7 21h10"/>'
};
let clima = config.clima;
let inicializado = false;

function iconoClima(codigo, esDia) {
  let icono = esDia ? ICONS.sun : ICONS.moon;
  if ([1, 2].includes(codigo)) icono = ICONS.partly;
  else if (codigo === 3) icono = ICONS.cloud;
  else if ([45, 48].includes(codigo)) icono = ICONS.fog;
  else if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(codigo)) icono = ICONS.rain;
  else if ([71, 73, 75, 77, 85, 86].includes(codigo)) icono = ICONS.snow;
  else if ([95, 96, 99].includes(codigo)) icono = ICONS.storm;
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icono}</svg>`;
}

function descripcion(codigo) {
  return DESCRIPCIONES.get(Number(codigo)) || "Tiempo variable";
}

function cacheValida(datos) {
  return datos && Number.isFinite(datos.temp) && Number.isFinite(datos.code) &&
    Array.isArray(datos.dias) && datos.dias.length >= 5 &&
    datos.dias.slice(0, 5).every((dia) =>
      Number.isFinite(dia.code) && Number.isFinite(dia.tmax) && Number.isFinite(dia.tmin));
}

function columnaAhora(datos, esDemo) {
  const codigo = Number(datos.code);
  const esDia = typeof datos.esDia === "boolean" ? datos.esDia : new Date().getHours() >= 7 && new Date().getHours() < 21;
  const hoy = datos.dias?.[0] || datos;
  const detalle = [`lluvia ${Math.round(Number(hoy.lluvia) || 0)}%`];
  if (Number.isFinite(datos.aqi)) detalle.push(`aire ${Math.round(datos.aqi)}`);
  const temperatura = Math.round(Number(datos.temp));
  return `<div class="clima-col ahora ${esDia ? "dia" : "noche"}">
    <span class="cd-dia">Ahora · ${escapar(esDemo ? "Datos demo" : descripcion(codigo))}</span>
    <span class="cd-fila"><span class="cd-ico">${iconoClima(codigo, esDia)}</span><span class="cd-temp">${temperatura}°</span></span>
    <span class="cd-temps">${Math.round(Number(hoy.tmax))}° / ${Math.round(Number(hoy.tmin))}°</span>
    <span class="cd-det">${detalle.join(" · ")}</span></div>`;
}

function renderizarTira(datos, esDemo) {
  if (!datos) {
    return '<div class="clima-col"><span class="cd-dia">Clima</span><span class="cd-det">Configúralo en Ajustes</span></div>';
  }
  let html = columnaAhora(datos, esDemo);
  for (let indice = 1; indice < 5; indice++) {
    const dia = datos.dias?.[indice];
    if (!dia) {
      html += '<div class="clima-col"><span class="cd-det">Sin previsión</span></div>';
      continue;
    }
    const fecha = new Date();
    fecha.setDate(fecha.getDate() + indice);
    html += `<div class="clima-col dia"><span class="cd-dia">${escapar(fecha.toLocaleDateString("es-ES", { weekday: "short" }))} ${fecha.getDate()}</span>
      <span class="cd-ico">${iconoClima(Number(dia.code), true)}</span>
      <span class="cd-temps">${Math.round(Number(dia.tmax))}° / ${Math.round(Number(dia.tmin))}°</span>
      <span class="cd-det">lluvia ${Math.round(Number(dia.lluvia) || 0)}%</span></div>`;
  }
  return html;
}

function pintarClima() {
  const strip = document.getElementById("clima-strip");
  if (clima.cache) {
    const actualizado = new Date(clima.cache.ts).toLocaleString("es-ES");
    strip.title = `${clima.ciudad || "Ubicación guardada"} · actualizado ${actualizado}`;
    strip.innerHTML = renderizarTira(clima.cache, false);
  } else if (clima.demo) {
    strip.title = "Datos demo · guarda una ubicación para ver la previsión real";
    strip.innerHTML = `${renderizarTira(DEMO, true)}<span class="clima-demo-chip">datos demo</span>`;
  } else {
    strip.title = clima.ciudad || "Configura el clima en Ajustes";
    strip.innerHTML = renderizarTira(null, false);
  }
}

function sincronizarAjustes() {
  const ubicacion = document.getElementById("clima-ubicacion");
  const demo = document.getElementById("clima-demo");
  if (document.activeElement !== ubicacion) ubicacion.value = clima.ciudad || "";
  demo.checked = clima.demo === true;
  const estado = document.getElementById("clima-status");
  if (clima.cache?.ts) {
    estado.textContent = `Última actualización: ${new Date(clima.cache.ts).toLocaleString("es-ES")}`;
  } else {
    estado.textContent = clima.ciudad
      ? "No hay previsión guardada todavía."
      : "Sin ubicación guardada.";
  }
}

async function leerClima() {
  const guardado = await leerAjuste("clima");
  clima = { ...config.clima, demo: true, cache: null, ...(guardado || {}) };
  if (!cacheValida(clima.cache)) clima.cache = null;
}

function urlConParametros(base, parametros) {
  const url = new URL(base);
  for (const [clave, valor] of Object.entries(parametros)) url.searchParams.set(clave, String(valor));
  return url.toString();
}

async function obtenerJson(url, origen) {
  const respuesta = await fetch(url);
  if (!respuesta.ok) throw new Error(`${origen}: HTTP ${respuesta.status}`);
  return respuesta.json();
}

async function actualizarPrevision(forzar = false) {
  if (!Number.isFinite(Number(clima.lat)) || !Number.isFinite(Number(clima.lon))) {
    pintarClima();
    sincronizarAjustes();
    return;
  }
  if (!forzar && clima.cache?.ts && Date.now() - clima.cache.ts < REFRESH_INTERVAL_MS) {
    pintarClima();
    sincronizarAjustes();
    return;
  }
  try {
    const datos = await obtenerJson(urlConParametros("https://api.open-meteo.com/v1/forecast", {
      latitude: clima.lat,
      longitude: clima.lon,
      current: "temperature_2m,weather_code,is_day",
      daily: "temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code",
      timezone: "auto",
      forecast_days: 5
    }), "Open-Meteo");
    if (!datos.current || !datos.daily || !Array.isArray(datos.daily.time) ||
        !Number.isFinite(datos.current.temperature_2m) ||
        !Number.isFinite(datos.current.weather_code) ||
        ![0, 1].includes(datos.current.is_day) ||
        !Array.isArray(datos.daily.weather_code) ||
        !Array.isArray(datos.daily.temperature_2m_max) ||
        !Array.isArray(datos.daily.temperature_2m_min) ||
        !Array.isArray(datos.daily.precipitation_probability_max) ||
        datos.daily.time.length < 5 ||
        datos.daily.weather_code.length < 5 ||
        datos.daily.temperature_2m_max.length < 5 ||
        datos.daily.temperature_2m_min.length < 5 ||
        datos.daily.precipitation_probability_max.length < 5) {
      throw new Error("Open-Meteo devolvió una previsión incompleta.");
    }
    for (let indice = 0; indice < 5; indice++) {
      if (!Number.isFinite(datos.daily.weather_code[indice]) ||
          !Number.isFinite(datos.daily.temperature_2m_max[indice]) ||
          !Number.isFinite(datos.daily.temperature_2m_min[indice])) {
        throw new Error("Open-Meteo devolvió datos diarios incompletos.");
      }
    }
    let calidadAire = null;
    let errorAire = "";
    try {
      const aire = await obtenerJson(urlConParametros("https://air-quality-api.open-meteo.com/v1/air-quality", {
        latitude: clima.lat,
        longitude: clima.lon,
        current: "european_aqi,pm2_5",
        timezone: "auto",
        forecast_days: 1
      }), "Open-Meteo Air Quality");
      calidadAire = Number.isFinite(aire.current?.european_aqi) ? aire.current.european_aqi : null;
    } catch (error) {
      errorAire = error.message;
    }
    const cache = {
      ts: Date.now(),
      temp: datos.current.temperature_2m,
      code: datos.current.weather_code,
      esDia: datos.current.is_day === 1,
      aqi: calidadAire,
      tmax: datos.daily.temperature_2m_max[0],
      tmin: datos.daily.temperature_2m_min[0],
      lluvia: datos.daily.precipitation_probability_max[0],
      dias: datos.daily.time.map((_, indice) => ({
        code: datos.daily.weather_code[indice],
        tmax: datos.daily.temperature_2m_max[indice],
        tmin: datos.daily.temperature_2m_min[indice],
        lluvia: datos.daily.precipitation_probability_max[indice]
      }))
    };
    clima = { ...clima, cache };
    await guardarAjuste("clima", clima);
    pintarClima();
    sincronizarAjustes();
    document.getElementById("clima-status").textContent = calidadAire !== null
      ? `Actualizado ${new Date(cache.ts).toLocaleString("es-ES")} · calidad del aire ${Math.round(calidadAire)}.`
      : `Previsión actualizada; calidad del aire no disponible${errorAire ? `: ${errorAire}` : ""}.`;
  } catch (error) {
    sincronizarAjustes();
    document.getElementById("clima-status").textContent =
      `No se pudo actualizar el clima: ${error.message}`;
    if (!clima.cache && !clima.demo) pintarClima();
  }
}

async function buscarUbicacion() {
  const nombre = document.getElementById("clima-ubicacion").value.trim();
  if (!nombre) {
    mostrarToast("Escribe el nombre de una población.");
    return;
  }
  document.getElementById("clima-status").textContent = "Buscando ubicación…";
  try {
    const datos = await obtenerJson(urlConParametros("https://geocoding-api.open-meteo.com/v1/search", {
      name: nombre,
      count: 1,
      language: "es",
      format: "json"
    }), "Open-Meteo Geocoding");
    const lugar = datos.results?.[0];
    if (!lugar || !Number.isFinite(lugar.latitude) || !Number.isFinite(lugar.longitude)) {
      document.getElementById("clima-status").textContent = "No se encontró esa ubicación.";
      return;
    }
    const ubicacion = [lugar.name, lugar.admin1, lugar.country].filter(Boolean).join(", ");
    clima = { ...clima, ciudad: ubicacion, lat: lugar.latitude, lon: lugar.longitude, cache: null };
    await guardarAjuste("clima", clima);
    sincronizarAjustes();
    await actualizarPrevision(true);
    mostrarToast(`Ubicación guardada: ${lugar.name}`);
  } catch (error) {
    document.getElementById("clima-status").textContent = `No se pudo buscar la ubicación: ${error.message}`;
  }
}

export async function iniciarClima() {
  if (inicializado) return;
  inicializado = true;
  await leerClima();
  const ubicacion = document.getElementById("clima-ubicacion");
  document.getElementById("btn-guardar-ubicacion").addEventListener("click", () => void buscarUbicacion());
  ubicacion.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter") {
      evento.preventDefault();
      void buscarUbicacion();
    }
  });
  document.getElementById("btn-actualizar-clima").addEventListener("click", () => void actualizarPrevision(true));
  document.getElementById("clima-demo").addEventListener("change", async (evento) => {
    clima = { ...clima, demo: evento.target.checked };
    try {
      await guardarAjuste("clima", clima);
      pintarClima();
      sincronizarAjustes();
    } catch (error) {
      mostrarToast(`No se pudo guardar el ajuste del clima: ${error.message}`);
    }
  });
  document.addEventListener("tablon:actualizar", () => {
    void leerClima().then(() => {
      pintarClima();
      sincronizarAjustes();
    }).catch((error) => {
      document.getElementById("clima-status").textContent = `No se pudieron leer los ajustes del clima: ${error.message}`;
    });
  });
  pintarClima();
  sincronizarAjustes();
  void actualizarPrevision(false);
  window.setInterval(() => void actualizarPrevision(false), REFRESH_INTERVAL_MS);
}
