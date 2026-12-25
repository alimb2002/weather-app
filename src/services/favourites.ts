import AsyncStorage from "@react-native-async-storage/async-storage";
import type { City } from "../types/city";

const STORAGE_KEY = "@weather/favourite-cities";
const STORAGE_TIMEOUT_MS = 10_000;
let pendingWrite: Promise<void> | null = null;

export class StorageTimeoutError extends Error {
  constructor() {
    super("Storage request timed out");
    this.name = "StorageTimeoutError";
  }
}

async function withStorageTimeout<T>(operation: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new StorageTimeoutError()), STORAGE_TIMEOUT_MS);
  });
  try {
    return await Promise.race([operation, timeout]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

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
  const saved = await withStorageTimeout((async () => {
    // A timed-out write cannot be cancelled. Read only after it settles.
    if (pendingWrite) {
      try {
        await pendingWrite;
      } catch {
        // Read the actual stored value after a failed write too.
      }
    }
    return AsyncStorage.getItem(STORAGE_KEY);
  })());
  if (saved === null) return [];

  const parsed: unknown = JSON.parse(saved);
  if (!Array.isArray(parsed)) throw new Error("Invalid saved favourites");
  const cities = parsed.map(parseCity);
  return cities.filter((city, index) => cities.findIndex((item) => item.id === city.id) === index);
}

export async function storeFavourites(cities: City[]): Promise<void> {
  if (pendingWrite) throw new StorageTimeoutError();
  const unique = new Map<number, City>();
  for (const city of cities) unique.set(city.id, parseCity(city));
  const write = AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([...unique.values()]));
  pendingWrite = write;
  const clearPendingWrite = () => {
    if (pendingWrite === write) pendingWrite = null;
  };
  void write.then(clearPendingWrite, clearPendingWrite);
  await withStorageTimeout(write);
}
