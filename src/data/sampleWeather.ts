export type SampleCity = {
  id: string;
  name: string;
  country: string;
};

export type ForecastDay = {
  day: string;
  condition: string;
  high: number;
  low: number;
  rainChance: number;
};

export type CurrentWeatherData = {
  city: SampleCity;
  temperature: number;
  condition: string;
};

export const sampleCurrentWeather: CurrentWeatherData = {
  city: { id: "london", name: "London", country: "United Kingdom" },
  temperature: 18,
  condition: "Partly cloudy",
};

export const sampleForecast: ForecastDay[] = [
  { day: "Monday · Today", condition: "Partly cloudy", high: 20, low: 12, rainChance: 20 },
  { day: "Tuesday", condition: "Sunny", high: 22, low: 13, rainChance: 5 },
  { day: "Wednesday", condition: "Light rain", high: 17, low: 11, rainChance: 75 },
  { day: "Thursday", condition: "Cloudy", high: 18, low: 12, rainChance: 30 },
  { day: "Friday", condition: "Sunny", high: 21, low: 14, rainChance: 10 },
];

export const sampleFavourites: SampleCity[] = [
  { id: "paris", name: "Paris", country: "France" },
  { id: "tokyo", name: "Tokyo", country: "Japan" },
];
