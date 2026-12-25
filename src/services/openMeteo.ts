import type { City } from "../types/city";
import type { ForecastDay, WeatherData } from "../types/weather";

const REQUEST_TIMEOUT_MS = 10_000;

export class RequestTimeoutError extends Error {
  constructor() {
    super("Request timed out");
    this.name = "RequestTimeoutError";
  }
}

async function fetchJson(url: string, signal: AbortSignal): Promise<unknown> {
  if (signal.aborted) throw new Error("Request cancelled");

  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let onAbort = () => {};
  const cancelled = new Promise<never>((_, reject) => {
    onAbort = () => {
      reject(new Error("Request cancelled"));
      controller.abort();
    };
    signal.addEventListener("abort", onAbort, { once: true });
    timer = setTimeout(() => {
      reject(new RequestTimeoutError());
      controller.abort();
    }, REQUEST_TIMEOUT_MS);
  });

  try {
    const request = (async (): Promise<unknown> => {
      await new Promise<void>(() => {}); // TEMP: remove this line after testing the timeout.
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) throw new Error("Request failed");
      const data: unknown = await response.json();
      return data;
    })();
    return await Promise.race([request, cancelled]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
    signal.removeEventListener("abort", onAbort);
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseCity(value: unknown): City {
  if (
    !isRecord(value) ||
    typeof value.id !== "number" ||
    typeof value.name !== "string" ||
    typeof value.latitude !== "number" ||
    typeof value.longitude !== "number" ||
    !Number.isFinite(value.latitude) ||
    !Number.isFinite(value.longitude)
  ) {
    throw new Error("Invalid city data");
  }

  return {
    id: value.id,
    name: value.name,
    region: typeof value.admin1 === "string" && value.admin1 ? value.admin1 : null,
    country: typeof value.country === "string" && value.country ? value.country : null,
    latitude: value.latitude,
    longitude: value.longitude,
  };
}

export async function searchCities(name: string, signal: AbortSignal): Promise<City[]> {
  const params = new URLSearchParams({
    name,
    count: "10",
    language: "en",
    format: "json",
  });
  const data = await fetchJson(
    `https://geocoding-api.open-meteo.com/v1/search?${params.toString()}`,
    signal,
  );
  if (!isRecord(data) || data.error === true) throw new Error("Invalid search response");
  if (data.results === undefined) return [];
  if (!Array.isArray(data.results)) throw new Error("Invalid search results");

  return data.results.map(parseCity);
}

function readArray(value: unknown): unknown[] {
  if (!Array.isArray(value)) throw new Error("Invalid forecast data");
  return value;
}

function readNumber(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error("Invalid weather value");
  }
  return value;
}

function readLocalDate(value: unknown): string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error("Invalid forecast date");
  }
  const date = new Date(`${value}T12:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new Error("Invalid forecast date");
  }
  return value;
}

function parseForecast(value: unknown): ForecastDay[] {
  if (!isRecord(value)) throw new Error("Invalid forecast");
  const dates = readArray(value.time);
  const highs = readArray(value.temperature_2m_max);
  const lows = readArray(value.temperature_2m_min);
  const codes = readArray(value.weather_code);
  const rain = readArray(value.precipitation_probability_max);
  if ([dates, highs, lows, codes, rain].some((values) => values.length < 5)) {
    throw new Error("Incomplete forecast");
  }

  return dates.slice(0, 5).map((date, index) => ({
    date: readLocalDate(date),
    high: readNumber(highs[index]),
    low: readNumber(lows[index]),
    weatherCode: readNumber(codes[index]),
    rainChance: rain[index] === null ? null : readNumber(rain[index]),
  }));
}

export async function fetchWeather(
  city: City,
  signal: AbortSignal,
): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    current: "temperature_2m,weather_code",
    daily: "temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max",
    timezone: "auto",
    forecast_days: "5",
    temperature_unit: "celsius",
  });
  const data = await fetchJson(
    `https://api.open-meteo.com/v1/forecast?${params.toString()}`,
    signal,
  );
  if (!isRecord(data) || data.error === true || !isRecord(data.current)) {
    throw new Error("Invalid weather response");
  }
  const { temperature_2m: temperature, weather_code: weatherCode } = data.current;
  if (
    typeof temperature !== "number" ||
    !Number.isFinite(temperature) ||
    typeof weatherCode !== "number" ||
    !Number.isFinite(weatherCode)
  ) {
    throw new Error("Invalid current weather");
  }
  return {
    current: { temperature, weatherCode },
    forecast: parseForecast(data.daily),
  };
}
