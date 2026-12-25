import { useState } from "react";
import { Keyboard, Pressable, Text, TextInput, View } from "react-native";

type CitySearchProps = {
  onSearch: (city: string) => void;
};

export default function CitySearch({ onSearch }: CitySearchProps) {
  const [query, setQuery] = useState("");

  function submitSearch() {
    const city = query.trim();
    if (!city) return;
    Keyboard.dismiss();
    onSearch(city);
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
          onChangeText={setQuery}
          onSubmitEditing={submitSearch}
          returnKeyType="search"
        />
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !query.trim() }}
          disabled={!query.trim()}
          onPress={submitSearch}
          className="min-h-12 items-center justify-center rounded-xl bg-teal-700 px-5 active:bg-teal-800 disabled:opacity-50"
        >
          <Text className="font-semibold text-white">Search</Text>
        </Pressable>
      </View>
    </View>
  );
}
