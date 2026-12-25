import { Pressable, Text, View } from "react-native";
import type { CurrentWeatherData } from "../data/sampleWeather";

type CurrentWeatherProps = {
  weather: CurrentWeatherData;
  onSave: () => void;
};

export default function CurrentWeather({ weather, onSave }: CurrentWeatherProps) {
  return (
    <View className="gap-3 rounded-3xl bg-slate-900 p-5">
      <Text className="text-xs font-semibold uppercase tracking-widest text-teal-300">
        Current weather
      </Text>
      <View>
        <Text className="text-2xl font-bold text-white">{weather.city.name}</Text>
        <Text className="text-sm text-slate-300">{weather.city.country}</Text>
      </View>
      <Text className="text-5xl font-bold text-white">{weather.temperature}°C</Text>
      <Text className="text-lg text-slate-200">{weather.condition}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={onSave}
        className="mt-1 min-h-12 items-center justify-center rounded-xl border border-slate-500 px-4 active:bg-slate-800"
      >
        <Text className="font-semibold text-white">Save to favourites</Text>
      </Pressable>
    </View>
  );
}
