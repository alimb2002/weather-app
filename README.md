# Weather App

An Android-first weather app built with React Native and Expo. Search for a city, see its weather and save it to your favourites.

## Features

- Search for cities using Open-Meteo's Geocoding API.
- View the current temperature in Celsius and the weather condition.
- View a five-day forecast with highs, lows, conditions and precipitation chances.
- Show forecast weekdays using the city's local dates.
- Save, select and remove favourite cities on the device.
- See loading, no-results and error messages. Search, weather and favourites operations have a 10-second timeout.
- Retry timed-out requests. Older search and weather responses are ignored.

Selecting a favourite fetches fresh weather. Only city details are saved locally, so the app needs an internet connection for weather.

## Tech stack

- React Native and Expo SDK 58
- TypeScript
- NativeWind and Tailwind CSS
- AsyncStorage for favourite cities
- Open-Meteo APIs

## Screenshots

*Add Android screenshots here.*

## Project structure

```text
App.tsx                       Main screen and app state
index.ts                      Expo entry point
src/
  components/                 Search, weather, forecast and favourites UI
  services/
    openMeteo.ts              City search and weather requests
    favourites.ts             Local favourite city storage
  types/                      City and weather types
  utils/
    dates.ts                  Forecast weekday formatting
    weatherCodes.ts           Weather code descriptions
assets/                       App icons and other image assets
global.css                    Tailwind CSS directives
PLAN.md                       Build plan
```

## How to run

You need Node.js with npm and an Android phone with a matching version of Expo Go, or an Android emulator.

1. Open a terminal in the project folder.
2. Install the dependencies.

   ```powershell
   npm install
   ```

3. Start Expo.

   ```powershell
   npx expo start
   ```

4. On your phone, open Expo Go and scan the QR code. Keep the phone and computer on the same Wi-Fi network. For an emulator, press `a` in the terminal.

Use the Expo Go build for SDK 58. If the installed version is incompatible, see the [official Expo Go downloads](https://expo.dev/go).

To check TypeScript:

```powershell
npx tsc --noEmit
```

## What I learned

- How to build a mobile screen with React Native and NativeWind.
- How to use TypeScript types for API responses and screen states.
- How to handle loading, errors, retries and slow requests.
- How to stop older requests from replacing newer results.
- How to save city details with AsyncStorage.
- How to format forecast dates without shifting them to the phone's timezone.

## Known limitations

- Temperatures are shown in Celsius only.
- City search runs when you press Search or the keyboard search key.
- The forecast shows Open-Meteo's precipitation chance, which can include snow.
- Weather does not refresh automatically. Select the city again to get fresh data.
- Favourites are stored on the device. There is no account or cloud sync.
- A timed-out storage write may still finish later. Retry in Favourites to reload the saved list before making more changes.

## Credit

Weather and city search data come from [Open-Meteo](https://open-meteo.com). City location data is based on [GeoNames](https://www.geonames.org/).
