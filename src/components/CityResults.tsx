import { Pressable, Text, View } from "react-native";
import type { City } from "../types/city";

type CityResultsProps = {
  cities: City[];
  onSelect: (city: City) => void;
};

export default function CityResults({ cities, onSelect }: CityResultsProps) {
  return (
    <View className="gap-2">
      {cities.map((city) => (
        <Pressable
          key={city.id}
          accessibilityRole="button"
          onPress={() => onSelect(city)}
          className="min-h-12 justify-center rounded-xl border border-slate-200 bg-white p-3 active:bg-slate-100"
        >
          <Text className="text-base font-semibold text-slate-900">{city.name}</Text>
          <Text className="text-sm text-slate-600">
            {city.region ?? "Region unavailable"} · {city.country ?? "Country unavailable"}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
