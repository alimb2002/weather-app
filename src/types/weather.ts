export type CurrentWeatherData = {
  temperature: number;
  weatherCode: number;
};

export type ForecastDay = {
  date: string;
  high: number;
  low: number;
  weatherCode: number;
  rainChance: number | null;
};

export type WeatherData = {
  current: CurrentWeatherData;
  forecast: ForecastDay[];
};

export type WeatherState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; reason: "timeout" | "request" }
  | { status: "success"; data: WeatherData };
