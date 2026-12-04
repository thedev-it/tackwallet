import { setThemeAction } from "../actions";
import { THEMES, THEME_LABEL, type Theme } from "../theme";

export function ThemeSelector({ current }: { current: Theme }) {
  return (
    <form action={setThemeAction} className="grid grid-cols-3 gap-2">
      {THEMES.map((theme) => {
        const active = theme === current;

        return (
          <button
            key={theme}
            type="submit"
            name="theme"
            value={theme}
            aria-pressed={active}
            className={`flex min-h-11 items-center justify-center gap-1.5 rounded-sm border text-body ${
              active
                ? "border-primary bg-surface font-semibold text-text"
                : "border-border bg-surface text-muted"
            }`}
          >
            {active ? (
              <span aria-hidden="true" className="text-primary">
                ✓
              </span>
            ) : null}
            {THEME_LABEL[theme]}
          </button>
        );
      })}
    </form>
  );
}
