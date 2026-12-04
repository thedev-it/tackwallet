export const THEME_COOKIE = "trackwall_theme";

export const THEMES = ["auto", "light", "dark"] as const;

export type Theme = (typeof THEMES)[number];

export const THEME_LABEL: Record<Theme, string> = {
  auto: "Auto",
  light: "Clair",
  dark: "Sombre",
};

export function isTheme(value: string): value is Theme {
  return (THEMES as readonly string[]).includes(value);
}

export function themeOrDefault(value: string | undefined): Theme {
  return value && isTheme(value) ? value : "auto";
}
