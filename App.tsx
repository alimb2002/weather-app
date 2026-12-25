import "./global.css";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useRef, useState, type ComponentRef } from "react";
import { Keyboard, KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import CitySearch, { type CitySearchHandle } from "./src/components/CitySearch";
import CurrentWeather from "./src/components/CurrentWeather";
import FavouriteCities from "./src/components/FavouriteCities";
import ForecastList from "./src/components/ForecastList";
import { loadFavourites, StorageTimeoutError, storeFavourites } from "./src/services/favourites";
import { fetchWeather, RequestTimeoutError } from "./src/services/openMeteo";
import type { City, FavouriteStorageStatus } from "./src/types/city";
import type { WeatherState } from "./src/types/weather";

type FavouriteUpdateResult = "success" | "error" | "timeout" | "busy";

export default function App() {
  const [message, setMessage] = useState("");
  const [weatherSelection, setWeatherSelection] = useState<{
    city: City;
    state: WeatherState;
  } | null>(null);
  const weatherRequestId = useRef(0);
  const weatherController = useRef<AbortController | null>(null);
  const searchRef = useRef<CitySearchHandle>(null);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const weatherOffset = useRef<number | null>(null);
  const pendingWeatherScroll = useRef(false);
  const [scrollRequest, setScrollRequest] = useState(0);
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
      storageWriteLock.current = false;
      setMessage("");
      setStorageStatus("ready");
    } catch (error) {
      if (id === storageRequestId.current) {
        setStorageStatus(error instanceof StorageTimeoutError ? "timeout" : "error");
      }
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

  const scrollToWeather = useCallback(() => {
    if (!pendingWeatherScroll.current || weatherOffset.current === null) return;
    scrollRef.current?.scrollTo({ y: Math.max(0, weatherOffset.current - 12), animated: true });
    pendingWeatherScroll.current = false;
  }, []);

  useEffect(() => {
    if (scrollRequest === 0) return;
    const frame = requestAnimationFrame(scrollToWeather);
    return () => cancelAnimationFrame(frame);
  }, [scrollRequest, scrollToWeather]);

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
    } catch (error) {
      if (id !== weatherRequestId.current || controller.signal.aborted) return;
      setWeatherSelection({
        city,
        state: { status: "error", reason: error instanceof RequestTimeoutError ? "timeout" : "request" },
      });
    } finally {
      if (id === weatherRequestId.current) weatherController.current = null;
    }
  }

  function selectCity(city: City) {
    setMessage("");
    void loadWeather(city);
  }

  function selectFavourite(city: City) {
    Keyboard.dismiss();
    searchRef.current?.setCityName(city.name);
    pendingWeatherScroll.current = true;
    selectCity(city);
    setScrollRequest((request) => request + 1);
  }

  function retryWeather() {
    if (weatherSelection) void loadWeather(weatherSelection.city);
  }

  async function updateFavourites(cities: City[]): Promise<FavouriteUpdateResult> {
    if (storageStatus !== "ready" || storageWriteLock.current) return "busy";
    storageWriteLock.current = true;
    setFavouriteMessage("");
    const id = ++storageRequestId.current;
    let needsReload = false;
    setStorageStatus("saving");
    try {
      await storeFavourites(cities);
      if (id !== storageRequestId.current) return "busy";
      favouritesRef.current = cities;
      setFavourites(cities);
      setStorageStatus("ready");
      return "success";
    } catch (error) {
      if (error instanceof StorageTimeoutError) {
        needsReload = true;
        if (id === storageRequestId.current) setStorageStatus("timeout");
        return "timeout";
      }
      if (id === storageRequestId.current) setStorageStatus("ready");
      return "error";
    } finally {
      if (!needsReload) storageWriteLock.current = false;
    }
  }

  async function saveFavourite() {
    if (!weatherSelection || weatherSelection.state.status !== "success" || storageStatus !== "ready") return;
    const city = weatherSelection.city;
    if (favouritesRef.current.some((item) => item.id === city.id)) {
      setMessage("This city is already saved.");
      return;
    }
    const result = await updateFavourites([...favouritesRef.current, city]);
    if (result === "busy") return;
    setMessage(
      result === "success"
        ? `${city.name} added to favourites.`
        : result === "timeout"
          ? "Update timed out. Try again in Favourites to reload saved cities."
          : "Could not save this city. Existing favourites were kept.",
    );
  }

  async function removeFavourite(city: City) {
    const remaining = favouritesRef.current.filter((item) => item.id !== city.id);
    if (remaining.length === favouritesRef.current.length) return;
    const result = await updateFavourites(remaining);
    if (result === "busy" || result === "timeout") return;
    setFavouriteMessage(
      result === "success" ? `${city.name} removed from favourites.` : "Could not remove this city. Existing favourites were kept.",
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
            ref={scrollRef}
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
              <CitySearch ref={searchRef} onSelect={selectCity} />
              {message ? (
                <Text accessibilityLiveRegion="polite" className="text-sm text-teal-800">
                  {message}
                </Text>
              ) : null}
              <View
                onLayout={(event) => {
                  weatherOffset.current = event.nativeEvent.layout.y;
                  scrollToWeather();
                }}
              >
                <CurrentWeather
                  city={weatherSelection?.city ?? null}
                  state={weatherSelection?.state ?? { status: "idle" }}
                  onRetry={retryWeather}
                  onSave={() => void saveFavourite()}
                  canSave={weatherSelection?.state.status === "success" && storageStatus === "ready"}
                  isSaved={favourites.some((city) => city.id === weatherSelection?.city.id)}
                />
              </View>
              {weatherSelection?.state.status === "success" ? (
                <ForecastList days={weatherSelection.state.data.forecast} />
              ) : null}
              <FavouriteCities
                cities={favourites}
                status={storageStatus}
                message={favouriteMessage}
                onSelect={selectFavourite}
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
