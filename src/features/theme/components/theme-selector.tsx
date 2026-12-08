import { setThemeAction } from "../actions";
import { THEMES, THEME_LABEL, type Theme } from "../theme";

export function ThemeSelector({ current }: { current: Theme }) {
  return (
    <form
      action={setThemeAction}
      className="grid grid-cols-3 gap-1 rounded-sm border border-border bg-bg p-1"
    >
      {THEMES.map((theme) => {
        const active = theme === current;

        return (
          <button
            key={theme}
            type="submit"
            name="theme"
            value={theme}
            aria-pressed={active}
            className={`relative flex min-h-11 items-center justify-center gap-1.5 rounded-[10px] px-3 text-body transition-colors duration-150 ${
              active
                ? "border border-border bg-surface font-semibold text-text"
                : "font-medium text-muted hover:text-text"
            }`}
          >
            <span>{THEME_LABEL[theme]}</span>
            {active ? (
              <span aria-hidden="true" className="text-caption text-primary">
                ✓
              </span>
            ) : null}
          </button>
        );
      })}
    </form>
  );
}
