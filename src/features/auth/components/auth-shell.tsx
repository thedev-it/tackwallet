import type { ReactNode } from "react";

import { AuthBrand } from "./auth-brand";

export function authInputClass(hasError: boolean): string {
  const borderClass = hasError
    ? "border-danger focus:border-danger"
    : "border-border focus:border-primary";

  return `min-h-11 w-full rounded-sm border bg-surface px-3.5 text-body text-text placeholder:text-muted transition-colors duration-150 md:bg-bg ${borderClass}`;
}

type AuthHeaderProps = {
  eyebrow: string;
  title: string;
  subtitle: string;
};

export function AuthHeader({ eyebrow, title, subtitle }: AuthHeaderProps) {
  return (
    <div>
      <AuthBrand className="mb-10 md:mb-8 lg:hidden" />
      <p className="text-caption font-semibold uppercase tracking-wider text-primary">{eyebrow}</p>
      <h1 className="mt-2 text-[26px] leading-tight font-bold tracking-tight text-text">
        {title}
      </h1>
      <p className="mt-1.5 text-body text-muted">{subtitle}</p>
    </div>
  );
}

type AuthFieldProps = {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
};

export function AuthField({ id, label, hint, error, children }: AuthFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-caption font-medium text-text">
        {label}
      </label>
      {children}
      {hint && !error ? <p className="mt-1.5 text-caption text-muted">{hint}</p> : null}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 flex items-center gap-1.5 text-caption text-danger">
          <span aria-hidden="true" className="font-bold">
            !
          </span>
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}
