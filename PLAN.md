# Weather app plan

## Scope

Android first, keeping shared code cross-platform where practical. Use React Native, Expo SDK 57, TypeScript, NativeWind v4 and Open-Meteo. Temperatures are Celsius only. No login, backend or GPS.

## Build steps

1. **Project setup** — Configure Expo, TypeScript and NativeWind. Verify the app opens on Android and NativeWind styles render.
2. **Screen layout** — Build the search bar, current weather card, five-day forecast and favourites sections using placeholder content.
3. **City search** — Use Open-Meteo geocoding to find cities. Show region and country to distinguish matches.
4. **Current weather** — Fetch the selected city's temperature and weather conditions.
5. **Forecast** — Show five days including today, with day name, high, low, condition and chance of rain. Use the searched city's local dates with `timezone=auto`.
6. **Favourites** — Save cities on the device, list them, select them and remove them. Verify persistence after restarting the app.
7. **UI states** — Handle loading, request errors, retry and no results. Prevent stale search responses from replacing newer results.
8. **Polish and test** — Check Android behaviour, date handling, accessibility and the complete search and favourites flow.

Keep API and storage logic separate from UI components. Review and test each step before starting the next.
