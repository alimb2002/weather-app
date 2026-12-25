import { Pressable, Text, View } from "react-native";
import type { SampleCity } from "../data/sampleWeather";

type FavouriteCitiesProps = {
  cities: SampleCity[];
  onRemove: (city: SampleCity) => void;
};

export default function FavouriteCities({ cities, onRemove }: FavouriteCitiesProps) {
  return (
    <View className="gap-3">
      <Text accessibilityRole="header" className="text-xl font-bold text-slate-900">
        Favourites
      </Text>
      {cities.map((city) => (
        <View
          key={city.id}
          className="flex-row items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4"
        >
          <View className="flex-1">
            <Text className="text-base font-semibold text-slate-900">{city.name}</Text>
            <Text className="text-sm text-slate-600">{city.country}</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Remove ${city.name} from favourites`}
            onPress={() => onRemove(city)}
            className="min-h-12 items-center justify-center rounded-xl bg-slate-100 px-4 active:bg-slate-200"
          >
            <Text className="font-semibold text-slate-700">Remove</Text>
          </Pressable>
        </View>
      ))}
    </View>
  );
}
