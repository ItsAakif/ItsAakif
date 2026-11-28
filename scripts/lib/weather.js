// Open-Meteo weather fetcher (SPEC §8.2). Fixed location from config (Q4).

import { NetworkError } from "./github.js";

const ICONS = {
  0: "sun",
  1: "cloud-sun",
  2: "cloud-sun",
  3: "cloud",
  45: "fog",
  48: "fog",
  51: "rain",
  53: "rain",
  55: "rain",
  56: "rain",
  57: "rain",
  61: "rain",
  63: "rain",
  65: "rain",
  66: "rain",
  67: "rain",
  71: "snow",
  73: "snow",
  75: "snow",
  77: "snow",
  80: "rain",
  81: "rain",
  82: "rain",
  85: "snow",
  86: "snow",
  95: "thunder",
  96: "thunder",
  99: "thunder",
};

export function iconFor(code) {
  return ICONS[code] || "cloud-sun";
}

/** @returns {Promise<{code:number, temperature:number|null, icon:string}>} */
export async function fetchWeather({ latitude, longitude }) {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
    `&current=temperature_2m,weather_code`;
  let res;
  try {
    res = await fetch(url, { headers: { "User-Agent": "profile-pixel-studio" } });
  } catch (err) {
    throw new NetworkError("weather fetch failed", err);
  }
  if (!res.ok) throw new NetworkError(`weather HTTP ${res.status}`);
  const json = await res.json();
  const code = json.current?.weather_code ?? 0;
  const temperature = json.current?.temperature_2m ?? null;
  return { code, temperature, icon: iconFor(code) };
}

export default { fetchWeather, iconFor };
