/** Recettes de classes basées uniquement sur les tokens (jamais de couleur en dur). */

export const cardClass = "rounded-md border border-border bg-surface p-4";

export const primaryButtonClass =
  "flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 text-body font-semibold text-on-primary transition-colors duration-200 ease-out disabled:opacity-60";

export const secondaryButtonClass =
  "flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-border bg-surface px-5 text-body font-medium text-text transition-colors duration-200 ease-out disabled:opacity-60";

export const dangerButtonClass =
  "flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-border bg-surface px-5 text-body font-medium text-danger transition-colors duration-200 ease-out disabled:opacity-60";

export const inputClass =
  "min-h-11 w-full rounded-sm border border-border bg-bg px-3 text-body text-text placeholder:text-muted focus:border-primary";

export const selectClass = `${inputClass} appearance-none`;

export const labelClass = "mb-1 block text-caption font-medium text-muted";

export const sectionTitleClass = "text-title text-text";
