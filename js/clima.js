import config from "../config.ejemplo.js";

const REFRESH_INTERVAL_MS = 30 * 60 * 1000;
const TIME_ZONE = "Europe/Madrid";
const climate = config.clima;
const hourFormatter = new Intl.DateTimeFormat("es-ES", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: TIME_ZONE
});
const dateFormatter = new Intl.DateTimeFormat("es-ES", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: TIME_ZONE
});
const numberFormatter = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 1 });
const weatherDescriptions = new Map([
  [0, "Despejado"],
  [1, "Mayormente despejado"],
  [2, "Parcialmente nublado"],
  [3, "Nublado"],
  [45, "Niebla"],
  [48, "Niebla engelante"],
  [51, "Llovizna ligera"],
  [53, "Llovizna moderada"],
  [55, "Llovizna intensa"],
  [56, "Llovizna engelante ligera"],
  [57, "Llovizna engelante intensa"],
  [61, "Lluvia ligera"],
  [63, "Lluvia moderada"],
  [65, "Lluvia intensa"],
  [66, "Lluvia engelante ligera"],
  [67, "Lluvia engelante intensa"],
  [71, "Nieve ligera"],
  [73, "Nieve moderada"],
  [75, "Nieve intensa"],
  [77, "Granizo menudo"],
  [80, "Chubascos ligeros"],
  [81, "Chubascos moderados"],
  [82, "Chubascos intensos"],
  [85, "Chubascos de nieve ligeros"],
  [86, "Chubascos de nieve intensos"],
  [95, "Tormenta"],
  [96, "Tormenta con granizo"],
  [99, "Tormenta intensa con granizo"]
]);
const iconMarkup = {
  sun: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m0-14.14-1.42 1.42m-11.3 11.3-1.42 1.42"></path></svg>',
  cloud: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18h10a4 4 0 0 0 .4-8A6 6 0 0 0 6 9.5 4.3 4.3 0 0 0 7 18Z"></path></svg>',
  rain: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 15h10a4 4 0 0 0 .4-8A6 6 0 0 0 6 6.5 4.3 4.3 0 0 0 7 15Z"></path><path d="m8 18-1 2m6-2-1 2m6-2-1 2"></path></svg>',
  snow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 14h10a4 4 0 0 0 .4-8A6 6 0 0 0 6 5.5 4.3 4.3 0 0 0 7 14Z"></path><path d="M8 17v4m-2-2h4m4-2v4m-2-2h4"></path></svg>',
  storm: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 14h10a4 4 0 0 0 .4-8A6 6 0 0 0 6 5.5 4.3 4.3 0 0 0 7 14Z"></path><path d="m13 15-3 4h3l-1 3"></path></svg>'
};

function updateClock() {
  const now = new Date();
  const time = document.getElementById("hora-actual");
  time.textContent = hourFormatter.format(now);
  time.dateTime = now.toISOString();
  document.getElementById("fecha-actual").textContent = dateFormatter.format(now);
}

function setStatus(element, message, isError = false) {
  element.textContent = message;
  element.classList.toggle("error", isError);
}

function buildUrl(base, values) {
  const url = new URL(base);
  for (const [key, value] of Object.entries(values)) {
    url.searchParams.set(key, String(value));
  }
  return url.toString();
}

async function fetchJson(url, source) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`${source}: HTTP ${response.status}`);
  }
  return response.json();
}

function weatherCategory(code) {
  if ([0, 1].includes(code)) return "sun";
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "rain";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "snow";
  if ([95, 96, 99].includes(code)) return "storm";
  return "cloud";
}

function renderHourlyForecast(hourly, currentTime) {
  const list = document.getElementById("prevision-horaria");
  const currentHour = currentTime.slice(0, 13);
  const start = hourly.time.findIndex((time) => time >= currentHour);
  if (start < 0 || hourly.time.length < start + 5) {
    throw new Error("Open-Meteo no devolvió cinco horas de previsión.");
  }

  const items = [];
  for (let index = start; index < start + 5; index++) {
    const time = hourly.time[index];
    const temperature = hourly.temperature_2m[index];
    const code = hourly.weather_code[index];
    if (!Number.isFinite(temperature) || !Number.isFinite(code)) {
      throw new Error("La previsión horaria contiene datos incompletos.");
    }

    const item = document.createElement("li");
    item.className = "franja-horaria";
    const hour = document.createElement("span");
    hour.textContent = `${time.slice(11, 13)}h`;
    const icon = document.createElement("span");
    const category = weatherCategory(code);
    icon.className = `icono-tiempo icono-${category}`;
    icon.innerHTML = iconMarkup[category];
    const condition = weatherDescriptions.get(code) || "Tiempo variable";
    icon.setAttribute("title", condition);
    const value = document.createElement("strong");
    value.className = "franja-temperatura";
    value.textContent = `${Math.round(temperature)}°`;
    item.append(hour, icon, value);
    items.push(item);
  }
  list.replaceChildren(...items);
}

function renderForecast(data) {
  const current = data.current;
  const today = data.daily;
  if (!current || !today || !Number.isFinite(current.temperature_2m) ||
      !Number.isFinite(current.weather_code) ||
      typeof current.time !== "string" ||
      !Number.isFinite(today.temperature_2m_max?.[0]) ||
      !Number.isFinite(today.temperature_2m_min?.[0]) ||
      !Number.isFinite(today.precipitation_probability_max?.[0]) ||
      !data.hourly || !Array.isArray(data.hourly.time) ||
      !Array.isArray(data.hourly.temperature_2m) ||
      !Array.isArray(data.hourly.weather_code)) {
    throw new Error("La respuesta de Open-Meteo está incompleta.");
  }

  document.getElementById("temperatura-actual").textContent = `${Math.round(current.temperature_2m)}°`;
  document.getElementById("descripcion-clima").textContent =
    weatherDescriptions.get(current.weather_code) || "Tiempo variable";
  const rain = today.precipitation_probability_max[0];
  const rainSummary = rain === 0 ? "Sin lluvia a la vista" : `Prob. de lluvia hasta ${Math.round(rain)}%`;
  document.getElementById("resumen-diario").textContent =
    `Máx. ${Math.round(today.temperature_2m_max[0])}° · Mín. ${Math.round(today.temperature_2m_min[0])}° · ${rainSummary}`;
  renderHourlyForecast(data.hourly, current.time);
}

async function updateForecast() {
  const status = document.getElementById("estado-prevision");
  setStatus(status, "Actualizando previsión…");
  try {
    const url = buildUrl("https://api.open-meteo.com/v1/forecast", {
      latitude: climate.lat,
      longitude: climate.lon,
      current: "temperature_2m,weather_code",
      hourly: "temperature_2m,weather_code",
      daily: "temperature_2m_max,temperature_2m_min,precipitation_probability_max",
      temperature_unit: "celsius",
      timezone: TIME_ZONE,
      forecast_days: Math.max(2, Number(climate.dias) || 2)
    });
    const data = await fetchJson(url, "Open-Meteo");
    renderForecast(data);
    setStatus(status, `Actualizado a las ${hourFormatter.format(new Date())}.`);
  } catch (error) {
    setStatus(status, `No se pudo actualizar el tiempo: ${error.message}`, true);
  }
}

function airQualityCategory(value) {
  if (value <= 20) return { label: "Buena", level: "buena" };
  if (value <= 40) return { label: "Razonable", level: "razonable" };
  if (value <= 60) return { label: "Moderada", level: "moderada" };
  if (value <= 80) return { label: "Mala", level: "mala" };
  if (value <= 100) return { label: "Muy mala", level: "muy-mala" };
  return { label: "Extremadamente mala", level: "extremadamente-mala" };
}

async function updateAirQuality() {
  const badge = document.getElementById("calidad-aire");
  const detail = document.getElementById("detalle-aire");
  const status = document.getElementById("estado-aire");
  setStatus(status, "Actualizando calidad del aire…");
  try {
    const url = buildUrl("https://air-quality-api.open-meteo.com/v1/air-quality", {
      latitude: climate.lat,
      longitude: climate.lon,
      current: "european_aqi,pm2_5",
      timezone: TIME_ZONE,
      forecast_days: 1
    });
    const data = await fetchJson(url, "Open-Meteo Air Quality");
    const aqi = data.current?.european_aqi;
    const pm25 = data.current?.pm2_5;
    if (!Number.isFinite(aqi) || !Number.isFinite(pm25)) {
      throw new Error("La respuesta no incluye ICA europeo y PM2,5.");
    }
    const category = airQualityCategory(aqi);
    badge.textContent = `Calidad del aire: ${category.label}`;
    badge.dataset.nivel = category.level;
    detail.textContent =
      `Índice europeo ${Math.round(aqi)} · PM2,5 ${numberFormatter.format(pm25)} µg/m³`;
    setStatus(status, `Actualizado a las ${hourFormatter.format(new Date())}.`);
  } catch (error) {
    badge.textContent = "Calidad del aire: no disponible";
    badge.dataset.nivel = "error";
    detail.textContent = "";
    setStatus(status, `No se pudo actualizar la calidad del aire: ${error.message}`, true);
  }
}

document.getElementById("ciudad-clima").textContent = climate.ciudad;
updateClock();
window.setInterval(updateClock, 1000);
void updateForecast();
void updateAirQuality();
window.setInterval(updateForecast, REFRESH_INTERVAL_MS);
window.setInterval(updateAirQuality, REFRESH_INTERVAL_MS);
