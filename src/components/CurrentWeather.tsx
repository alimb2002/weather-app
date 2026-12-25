import { ActivityIndicator, Pressable, Text, View } from "react-native";
import type { City } from "../types/city";
import type { WeatherState } from "../types/weather";
import { weatherCodeToText } from "../utils/weatherCodes";

type CurrentWeatherProps = {
  city: City | null;
  state: WeatherState;
  onRetry: () => void;
  onSave: () => void;
  canSave: boolean;
  isSaved: boolean;
};

export default function CurrentWeather({
  city, state, onRetry, onSave, canSave, isSaved,
}: CurrentWeatherProps) {
  return (
    <View className="gap-3 rounded-3xl bg-slate-900 p-5">
      <Text className="text-xs font-semibold uppercase tracking-widest text-teal-300">
        Current weather
      </Text>
      {city ? (
        <View>
          <Text className="text-2xl font-bold text-white">{city.name}</Text>
          <Text className="text-sm text-slate-300">
            {city.region ?? "Region unavailable"} · {city.country ?? "Country unavailable"}
          </Text>
        </View>
      ) : null}
      {!city || state.status === "idle" ? (
        <Text className="text-base text-slate-200">Search for a city to see current weather.</Text>
      ) : null}
      {city && state.status === "loading" ? (
        <View className="flex-row items-center gap-2">
          <ActivityIndicator color="#5eead4" />
          <Text accessibilityLiveRegion="polite" className="text-base text-slate-200">
            Loading current weather…
          </Text>
        </View>
      ) : null}
      {city && state.status === "error" ? (
        <View className="gap-3">
          <Text accessibilityLiveRegion="polite" className="text-base text-slate-200">
            {state.reason === "timeout"
              ? "Request timed out. Try again."
              : "Could not load current weather. Check your connection and try again."}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={onRetry}
            className="min-h-12 items-center justify-center rounded-xl border border-slate-500 px-4 active:bg-slate-800"
          >
            <Text className="font-semibold text-white">Try again</Text>
          </Pressable>
        </View>
      ) : null}
      {city && state.status === "success" ? (
        <>
          <Text className="text-5xl font-bold text-white">{state.data.current.temperature}°C</Text>
          <Text className="text-lg text-slate-200">{weatherCodeToText(state.data.current.weatherCode)}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: !canSave || isSaved }}
            disabled={!canSave || isSaved}
            onPress={onSave}
            className="mt-1 min-h-12 items-center justify-center rounded-xl border border-slate-500 px-4 active:bg-slate-800 disabled:opacity-50"
          >
            <Text className="font-semibold text-white">
              {isSaved ? "Saved to favourites" : "Save to favourites"}
            </Text>
          </Pressable>
        </>
      ) : null}
    </View>
  );
}
