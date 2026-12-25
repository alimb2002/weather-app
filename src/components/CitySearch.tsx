import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { ActivityIndicator, Keyboard, Pressable, Text, TextInput, View } from "react-native";
import { RequestTimeoutError, searchCities } from "../services/openMeteo";
import type { City } from "../types/city";
import CityResults from "./CityResults";

type CitySearchProps = {
  onSelect: (city: City) => void;
  ref?: Ref<CitySearchHandle>;
};

export type CitySearchHandle = {
  setCityName: (name: string) => void;
};

type SearchState =
  | { status: "idle" }
  | { status: "hint" }
  | { status: "loading" }
  | { status: "results"; cities: City[] }
  | { status: "empty" }
  | { status: "error"; reason: "timeout" | "request" };

export default function CitySearch({ onSelect, ref }: CitySearchProps) {
  const [query, setQuery] = useState("");
  const [state, setState] = useState<SearchState>({ status: "idle" });
  const requestId = useRef(0);
  const controller = useRef<AbortController | null>(null);

  useImperativeHandle(ref, () => ({
    setCityName(name: string) {
      requestId.current += 1;
      controller.current?.abort();
      controller.current = null;
      setQuery(name);
      setState({ status: "idle" });
    },
  }), []);

  useEffect(() => {
    return () => {
      requestId.current += 1;
      controller.current?.abort();
    };
  }, []);

  function changeQuery(value: string) {
    requestId.current += 1;
    controller.current?.abort();
    controller.current = null;
    setQuery(value);
    setState({ status: "idle" });
  }

  async function submitSearch() {
    const name = query.trim();
    Keyboard.dismiss();
    const id = ++requestId.current;
    controller.current?.abort();
    controller.current = null;

    if (name.length < 2) {
      setState({ status: "hint" });
      return;
    }

    const currentController = new AbortController();
    controller.current = currentController;
    setState({ status: "loading" });

    try {
      const cities = await searchCities(name, currentController.signal);
      if (id !== requestId.current || currentController.signal.aborted) return;
      setState(cities.length ? { status: "results", cities } : { status: "empty" });
    } catch (error) {
      if (id !== requestId.current || currentController.signal.aborted) return;
      setState({ status: "error", reason: error instanceof RequestTimeoutError ? "timeout" : "request" });
    } finally {
      if (id === requestId.current) controller.current = null;
    }
  }

  function selectCity(city: City) {
    setQuery(city.name);
    setState({ status: "idle" });
    onSelect(city);
  }

  return (
    <View className="gap-2">
      <Text className="text-sm font-semibold text-slate-700">Search for a city</Text>
      <View className="flex-row items-center gap-2">
        <TextInput
          accessibilityLabel="City name"
          className="min-h-12 min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900"
          placeholder="e.g. London"
          placeholderTextColor="#64748b"
          value={query}
          onChangeText={changeQuery}
          onSubmitEditing={() => void submitSearch()}
          returnKeyType="search"
        />
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !query.trim() }}
          disabled={!query.trim()}
          onPress={() => void submitSearch()}
          className="min-h-12 items-center justify-center rounded-xl bg-teal-700 px-5 active:bg-teal-800 disabled:opacity-50"
        >
          <Text className="font-semibold text-white">Search</Text>
        </Pressable>
      </View>
      {state.status === "hint" ? (
        <Text accessibilityLiveRegion="polite" className="text-sm text-slate-600">
          Enter at least two characters to search.
        </Text>
      ) : null}
      {state.status === "loading" ? (
        <View className="flex-row items-center gap-2 py-2">
          <ActivityIndicator color="#0f766e" />
          <Text accessibilityLiveRegion="polite" className="text-sm text-slate-600">
            Searching cities…
          </Text>
        </View>
      ) : null}
      {state.status === "empty" ? (
        <Text accessibilityLiveRegion="polite" className="text-sm text-slate-600">
          No cities found. Try another name.
        </Text>
      ) : null}
      {state.status === "error" ? (
        <View className="gap-2">
          <Text accessibilityLiveRegion="polite" className="text-sm text-red-700">
            {state.reason === "timeout"
              ? "Request timed out. Try again."
              : "Could not search for cities. Check your connection and try again."}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => void submitSearch()}
            className="min-h-12 self-start justify-center rounded-xl bg-slate-200 px-4 active:bg-slate-300"
          >
            <Text className="font-semibold text-slate-800">Try again</Text>
          </Pressable>
        </View>
      ) : null}
      {state.status === "results" ? (
        <CityResults cities={state.cities} onSelect={selectCity} />
      ) : null}
    </View>
  );
}
