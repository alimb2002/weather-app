import { Linking, Text, View } from "react-native";
import type { ForecastDay } from "../types/weather";
import { formatForecastDay } from "../utils/dates";
import { weatherCodeToText } from "../utils/weatherCodes";

type ForecastListProps = {
  days: ForecastDay[];
};

export default function ForecastList({ days }: ForecastListProps) {
  return (
    <View className="gap-3">
      <Text accessibilityRole="header" className="text-xl font-bold text-slate-900">
        5-day forecast
      </Text>
      <View className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {days.map((day, index) => (
          <View
            key={day.date}
            className={index === 0 ? "gap-1 p-4" : "gap-1 border-t border-slate-200 p-4"}
          >
            <View className="flex-row flex-wrap items-center justify-between gap-2">
              <Text className="text-base font-semibold text-slate-900">
                {formatForecastDay(day.date, index === 0)}
              </Text>
              <Text className="text-base font-semibold text-slate-900">
                High {day.high}°C · Low {day.low}°C
              </Text>
            </View>
            <View className="flex-row flex-wrap items-center justify-between gap-2">
              <Text className="text-sm text-slate-600">{weatherCodeToText(day.weatherCode)}</Text>
              <Text className="text-sm font-medium text-teal-700">
                {day.rainChance === null ? "Precipitation chance unavailable" : `${day.rainChance}% precipitation chance`}
              </Text>
            </View>
          </View>
        ))}
      </View>
      <Text
        accessibilityRole="link"
        onPress={() => void Linking.openURL("https://open-meteo.com").catch(() => {})}
        className="self-start text-xs text-teal-700 underline"
      >
        Weather data by Open-Meteo.com
      </Text>
    </View>
  );
}
