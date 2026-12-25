const weekdayFormatter = new Intl.DateTimeFormat("en", {
  weekday: "long",
  timeZone: "UTC",
});

export function formatForecastDay(localDate: string, isToday: boolean): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(localDate);
  if (!match) return "Unknown day";

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  // Use UTC only to calculate the weekday of the city's calendar date.
  const date = new Date(Date.UTC(year, month - 1, day, 12));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) return "Unknown day";

  const weekday = weekdayFormatter.format(date);
  return isToday ? `${weekday} · Today` : weekday;
}
