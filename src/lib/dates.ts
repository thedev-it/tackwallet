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
