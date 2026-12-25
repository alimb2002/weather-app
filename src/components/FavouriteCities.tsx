import { ActivityIndicator, Pressable, Text, View } from "react-native";
import type { City, FavouriteStorageStatus } from "../types/city";

type FavouriteCitiesProps = {
  cities: City[];
  status: FavouriteStorageStatus;
  message: string;
  onSelect: (city: City) => void;
  onRemove: (city: City) => void;
  onRetry: () => void;
};

export default function FavouriteCities({
  cities, status, message, onSelect, onRemove, onRetry,
}: FavouriteCitiesProps) {
  return (
    <View className="gap-3">
      <Text accessibilityRole="header" className="text-xl font-bold text-slate-900">
        Favourites
      </Text>
      {status === "loading" || status === "saving" ? (
        <View className="flex-row items-center gap-2">
          <ActivityIndicator color="#0f766e" />
          <Text className="text-sm text-slate-600">
            {status === "loading" ? "Loading favourites…" : "Updating favourites…"}
          </Text>
        </View>
      ) : null}
      {status === "error" || status === "timeout" ? (
        <View className="gap-2">
          <Text accessibilityLiveRegion="polite" className="text-sm text-red-700">
            {status === "timeout"
              ? "Request timed out. Try again."
              : "Could not reload saved favourites. Try again."}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={onRetry}
            className="min-h-12 self-start justify-center rounded-xl bg-slate-200 px-4 active:bg-slate-300"
          >
            <Text className="font-semibold text-slate-800">Try again</Text>
          </Pressable>
        </View>
      ) : null}
      {message ? (
        <Text accessibilityLiveRegion="polite" className="text-sm text-teal-800">
          {message}
        </Text>
      ) : null}
      {status === "ready" && cities.length === 0 ? (
        <Text className="text-sm text-slate-600">No favourites yet. Save a city to add it here.</Text>
      ) : null}
      {cities.map((city) => (
        <View
          key={city.id}
          className="flex-row items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3"
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Load weather for ${city.name}, ${city.region ?? ""}, ${city.country ?? ""}`}
            onPress={() => onSelect(city)}
            className="min-h-12 flex-1 justify-center rounded-xl px-2 active:bg-slate-100"
          >
            <Text className="text-base font-semibold text-slate-900">{city.name}</Text>
            <Text className="text-sm text-slate-600">
              {city.region ?? "Region unavailable"} · {city.country ?? "Country unavailable"}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Remove ${city.name} from favourites`}
            accessibilityState={{ disabled: status !== "ready" }}
            disabled={status !== "ready"}
            onPress={() => onRemove(city)}
            className="min-h-12 items-center justify-center rounded-xl bg-slate-100 px-4 active:bg-slate-200 disabled:opacity-50"
          >
            <Text className="font-semibold text-slate-700">Remove</Text>
          </Pressable>
        </View>
      ))}
    </View>
  );
}
