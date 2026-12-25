import type { City } from "../types/city";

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
  const response = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?${params.toString()}`,
    { signal },
  );
  if (!response.ok) throw new Error("City search failed");

  const data: unknown = await response.json();
  if (!isRecord(data) || data.error === true) throw new Error("Invalid search response");
  if (data.results === undefined) return [];
  if (!Array.isArray(data.results)) throw new Error("Invalid search results");

  return data.results.map(parseCity);
}
