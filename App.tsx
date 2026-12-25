import "./global.css";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import CitySearch from "./src/components/CitySearch";
import CurrentWeather from "./src/components/CurrentWeather";
import FavouriteCities from "./src/components/FavouriteCities";
import ForecastList from "./src/components/ForecastList";
import { sampleFavourites } from "./src/data/sampleWeather";
import { fetchWeather } from "./src/services/openMeteo";
import type { City } from "./src/types/city";
import type { WeatherState } from "./src/types/weather";

export default function App() {
  const [message, setMessage] = useState("");
  const [weatherSelection, setWeatherSelection] = useState<{
    city: City;
    state: WeatherState;
  } | null>(null);
  const weatherRequestId = useRef(0);
  const weatherController = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      weatherRequestId.current += 1;
      weatherController.current?.abort();
    };
  }, []);

  async function loadWeather(city: City) {
    const id = ++weatherRequestId.current;
    weatherController.current?.abort();
    const controller = new AbortController();
    weatherController.current = controller;
    setWeatherSelection({ city, state: { status: "loading" } });

    try {
      const data = await fetchWeather(city, controller.signal);
      if (id !== weatherRequestId.current || controller.signal.aborted) return;
      setWeatherSelection({ city, state: { status: "success", data } });
    } catch {
      if (id !== weatherRequestId.current || controller.signal.aborted) return;
      setWeatherSelection({ city, state: { status: "error" } });
    } finally {
      if (id === weatherRequestId.current) weatherController.current = null;
    }
  }

  function selectCity(city: City) {
    setMessage("");
    void loadWeather(city);
  }

  function retryWeather() {
    if (weatherSelection) void loadWeather(weatherSelection.city);
  }

  function previewSave() {
    setMessage("Saving favourites will be available in a later step.");
  }

  function previewRemove() {
    setMessage("Removing favourites will be available in a later step.");
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView className="flex-1 bg-slate-50" edges={["top", "bottom", "left", "right"]}>
        <StatusBar style="dark" />
        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            className="flex-1"
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
          >
            <View className="gap-6 px-5 pb-8 pt-4">
              <View className="gap-1">
                <Text accessibilityRole="header" className="text-3xl font-bold text-slate-900">
                  Weather
                </Text>
                <Text className="text-sm text-slate-600">Current weather and 5-day forecast</Text>
              </View>
              <CitySearch onSelect={selectCity} />
              {message ? (
                <Text accessibilityLiveRegion="polite" className="text-sm text-teal-800">
                  {message}
                </Text>
              ) : null}
              <CurrentWeather
                city={weatherSelection?.city ?? null}
                state={weatherSelection?.state ?? { status: "idle" }}
                onRetry={retryWeather}
                onSave={previewSave}
              />
              {weatherSelection?.state.status === "success" ? (
                <ForecastList days={weatherSelection.state.data.forecast} />
              ) : null}
              <FavouriteCities cities={sampleFavourites} onRemove={previewRemove} />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
