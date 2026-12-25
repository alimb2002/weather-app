import "./global.css";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import CitySearch from "./src/components/CitySearch";
import CurrentWeather from "./src/components/CurrentWeather";
import FavouriteCities from "./src/components/FavouriteCities";
import ForecastList from "./src/components/ForecastList";
import { sampleCurrentWeather, sampleFavourites, sampleForecast } from "./src/data/sampleWeather";
import type { City } from "./src/types/city";

export default function App() {
  const [message, setMessage] = useState("");
  const [selectedCity, setSelectedCity] = useState<City | null>(null);

  function selectCity(city: City) {
    setSelectedCity(city);
    setMessage("");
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
                <Text className="text-sm text-slate-600">Sample weather dashboard</Text>
              </View>
              <CitySearch onSelect={selectCity} />
              {selectedCity ? (
                <Text accessibilityLiveRegion="polite" className="text-sm font-semibold text-teal-800">
                  Selected city: {selectedCity.name}
                  {selectedCity.region ? ` · ${selectedCity.region}` : ""}
                  {selectedCity.country ? ` · ${selectedCity.country}` : ""}
                </Text>
              ) : null}
              {message ? (
                <Text accessibilityLiveRegion="polite" className="text-sm text-teal-800">
                  {message}
                </Text>
              ) : null}
              <CurrentWeather weather={sampleCurrentWeather} onSave={previewSave} />
              <ForecastList days={sampleForecast} />
              <FavouriteCities cities={sampleFavourites} onRemove={previewRemove} />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
