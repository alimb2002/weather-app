export type City = {
  id: number;
  name: string;
  region: string | null;
  country: string | null;
  latitude: number;
  longitude: number;
};

export type FavouriteStorageStatus = "loading" | "ready" | "saving" | "error" | "timeout";
