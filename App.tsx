import "./global.css";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import CitySearch from "./src/components/CitySearch";
import CurrentWeather from "./src/components/CurrentWeather";
import FavouriteCities from "./src/components/FavouriteCities";
import ForecastList from "./src/components/ForecastList";
import { loadFavourites, storeFavourites } from "./src/services/favourites";
import { fetchWeather } from "./src/services/openMeteo";
import type { City, FavouriteStorageStatus } from "./src/types/city";
import type { WeatherState } from "./src/types/weather";

export default function App() {
  const [message, setMessage] = useState("");
  const [weatherSelection, setWeatherSelection] = useState<{
    city: City;
    state: WeatherState;
  } | null>(null);
  const weatherRequestId = useRef(0);
  const weatherController = useRef<AbortController | null>(null);
  const [favourites, setFavourites] = useState<City[]>([]);
  const [storageStatus, setStorageStatus] = useState<FavouriteStorageStatus>("loading");
  const [favouriteMessage, setFavouriteMessage] = useState("");
  const favouritesRef = useRef<City[]>([]);
  const storageRequestId = useRef(0);
  const storageWriteLock = useRef(false);

  const reloadFavourites = useCallback(async () => {
    const id = ++storageRequestId.current;
    setStorageStatus("loading");
    setFavouriteMessage("");
    try {
      const cities = await loadFavourites();
      if (id !== storageRequestId.current) return;
      favouritesRef.current = cities;
      setFavourites(cities);
      setStorageStatus("ready");
    } catch {
      if (id === storageRequestId.current) setStorageStatus("error");
    }
  }, []);

  useEffect(() => {
    void reloadFavourites();
    return () => {
      storageRequestId.current += 1;
    };
  }, [reloadFavourites]);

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

  async function updateFavourites(cities: City[]): Promise<boolean> {
    if (storageStatus !== "ready" || storageWriteLock.current) return false;
    storageWriteLock.current = true;
    const id = ++storageRequestId.current;
    setStorageStatus("saving");
    try {
      await storeFavourites(cities);
      if (id !== storageRequestId.current) return false;
      favouritesRef.current = cities;
      setFavourites(cities);
      setStorageStatus("ready");
      return true;
    } catch {
      if (id === storageRequestId.current) setStorageStatus("ready");
      return false;
    } finally {
      storageWriteLock.current = false;
    }
  }

  async function saveFavourite() {
    if (!weatherSelection || weatherSelection.state.status !== "success" || storageStatus !== "ready") return;
    const city = weatherSelection.city;
    if (favouritesRef.current.some((item) => item.id === city.id)) {
      setMessage("This city is already saved.");
      return;
    }
    const saved = await updateFavourites([...favouritesRef.current, city]);
    setMessage(saved ? `${city.name} added to favourites.` : "Could not save this city. Existing favourites were kept.");
  }

  async function removeFavourite(city: City) {
    const remaining = favouritesRef.current.filter((item) => item.id !== city.id);
    if (remaining.length === favouritesRef.current.length) return;
    const removed = await updateFavourites(remaining);
    setFavouriteMessage(
      removed ? `${city.name} removed from favourites.` : "Could not remove this city. Existing favourites were kept.",
    );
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
                onSave={() => void saveFavourite()}
                canSave={weatherSelection?.state.status === "success" && storageStatus === "ready"}
                isSaved={favourites.some((city) => city.id === weatherSelection?.city.id)}
              />
              {weatherSelection?.state.status === "success" ? (
                <ForecastList days={weatherSelection.state.data.forecast} />
              ) : null}
              <FavouriteCities
                cities={favourites}
                status={storageStatus}
                message={favouriteMessage}
                onSelect={selectCity}
                onRemove={(city) => void removeFavourite(city)}
                onRetry={() => void reloadFavourites()}
              />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
