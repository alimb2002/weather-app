import { Text, View } from "react-native";
import type { ForecastDay } from "../data/sampleWeather";

type ForecastListProps = {
  days: ForecastDay[];
};

export default function ForecastList({ days }: ForecastListProps) {
  return (
    <View className="gap-3">
      <Text accessibilityRole="header" className="text-xl font-bold text-slate-900">
        5-day forecast · Sample
      </Text>
      <View className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {days.map((day, index) => (
          <View
            key={day.day}
            className={index === 0 ? "gap-1 p-4" : "gap-1 border-t border-slate-200 p-4"}
          >
            <View className="flex-row flex-wrap items-center justify-between gap-2">
              <Text className="text-base font-semibold text-slate-900">{day.day}</Text>
              <Text className="text-base font-semibold text-slate-900">
                {day.high}° / {day.low}°
              </Text>
            </View>
            <View className="flex-row flex-wrap items-center justify-between gap-2">
              <Text className="text-sm text-slate-600">{day.condition}</Text>
              <Text className="text-sm font-medium text-teal-700">{day.rainChance}% rain</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}
