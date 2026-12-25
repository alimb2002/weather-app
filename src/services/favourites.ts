import AsyncStorage from "@react-native-async-storage/async-storage";
import type { City } from "../types/city";

const STORAGE_KEY = "@weather/favourite-cities";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseCity(value: unknown): City {
  if (
    !isRecord(value) ||
    typeof value.id !== "number" ||
    !Number.isSafeInteger(value.id) ||
    typeof value.name !== "string" ||
    !value.name ||
    !(typeof value.region === "string" || value.region === null) ||
    !(typeof value.country === "string" || value.country === null) ||
    typeof value.latitude !== "number" ||
    !Number.isFinite(value.latitude) ||
    Math.abs(value.latitude) > 90 ||
    typeof value.longitude !== "number" ||
    !Number.isFinite(value.longitude) ||
    Math.abs(value.longitude) > 180
  ) {
    throw new Error("Invalid saved city");
  }

  // Copy only city fields, even if the stored object contains other data.
  return {
    id: value.id,
    name: value.name,
    region: value.region,
    country: value.country,
    latitude: value.latitude,
    longitude: value.longitude,
  };
}

export async function loadFavourites(): Promise<City[]> {
  const saved = await AsyncStorage.getItem(STORAGE_KEY);
  if (saved === null) return [];

  const parsed: unknown = JSON.parse(saved);
  if (!Array.isArray(parsed)) throw new Error("Invalid saved favourites");
  const cities = parsed.map(parseCity);
  return cities.filter((city, index) => cities.findIndex((item) => item.id === city.id) === index);
}

export async function storeFavourites(cities: City[]): Promise<void> {
  const unique = new Map<number, City>();
  for (const city of cities) unique.set(city.id, parseCity(city));
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([...unique.values()]));
}
