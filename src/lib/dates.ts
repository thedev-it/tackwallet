/** Dates stockées en UTC, affichées et saisies en Africa/Brazzaville (UTC+1). */

export const APP_TIME_ZONE = "Africa/Brazzaville";

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  timeZone: APP_TIME_ZONE,
  day: "numeric",
  month: "short",
  year: "numeric",
});

const inputFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: APP_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Date du jour à Brazzaville au format `YYYY-MM-DD`. */
export function todayInAppZone(now: Date = new Date()): string {
  return inputFormatter.format(now);
}

/** Convertit une date `YYYY-MM-DD` en instant UTC (minuit UTC). */
export function parseDateOnly(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

/** `YYYY-MM-DD` pour préremplir un `<input type="date">`. */
export function toDateInputValue(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function formatDate(date: Date): string {
  return dateFormatter.format(date);
}

const dayMonthFormatter = new Intl.DateTimeFormat("fr-FR", {
  timeZone: APP_TIME_ZONE,
  day: "numeric",
  month: "long",
});

const dayMonthYearFormatter = new Intl.DateTimeFormat("fr-FR", {
  timeZone: APP_TIME_ZONE,
  day: "numeric",
  month: "long",
  year: "numeric",
});

function shiftDateKey(dateKey: string, deltaDays: number): string {
  const date = parseDateOnly(dateKey);
  date.setUTCDate(date.getUTCDate() + deltaDays);
  return toDateInputValue(date);
}

/** Ex. « Aujourd'hui · 12 décembre », « Hier · 11 décembre » ou « 10 décembre 2026 ». */
export function formatDayGroupLabel(date: Date, now: Date = new Date()): string {
  const key = toDateInputValue(date);
  const todayKey = todayInAppZone(now);
  const yesterdayKey = shiftDateKey(todayKey, -1);

  if (key === todayKey) return `Aujourd'hui · ${dayMonthFormatter.format(date)}`;
  if (key === yesterdayKey) return `Hier · ${dayMonthFormatter.format(date)}`;
  return dayMonthYearFormatter.format(date);
}

/** Ex. « Aujourd'hui », « Hier » ou « 12 décembre » pour la carte Date du formulaire. */
export function formatRelativeDateInput(dateKey: string, now: Date = new Date()): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return dateKey;
  const todayKey = todayInAppZone(now);
  const yesterdayKey = shiftDateKey(todayKey, -1);
  const date = parseDateOnly(dateKey);

  if (dateKey === todayKey) return "Aujourd'hui";
  if (dateKey === yesterdayKey) return "Hier";
  return dayMonthFormatter.format(date);
}
