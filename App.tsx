import "./global.css";
import { StatusBar } from "expo-status-bar";
import { Text, View } from "react-native";

export default function App() {
  return (
    <View className="flex-1 items-center justify-center bg-sky-50">
      <Text className="text-2xl font-bold text-sky-900">Weather app</Text>
      <Text className="mt-2 text-base text-sky-700">NativeWind is ready.</Text>
      <StatusBar style="auto" />
    </View>
  );
}
