export type CurrentWeatherData = {
  temperature: number;
  weatherCode: number;
};

export type CurrentWeatherState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error" }
  | { status: "success"; data: CurrentWeatherData };
