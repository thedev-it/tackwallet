import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";

import { logoutAction } from "@/features/auth/actions";
import { ThemeSelector } from "@/features/theme/components/theme-selector";
import { THEME_COOKIE, themeOrDefault } from "@/features/theme/theme";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Paramètres" };

export default async function SettingsPage() {
  const user = await requireUser();
  const store = await cookies();
  const theme = themeOrDefault(store.get(THEME_COOKIE)?.value);

  return (
    <div className="space-y-6 md:mx-auto md:max-w-3xl">
      <header className="flex items-center justify-between rounded-sm border border-border bg-surface px-3 py-2.5">
        <Link
          href="/"
          aria-label="Retour"
          className="flex h-10 w-10 items-center justify-center rounded-sm text-muted transition-colors duration-150 hover:text-text"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-5"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </Link>
        <h1 className="text-body font-semibold text-text">Paramètres</h1>
        <span aria-hidden="true" className="w-10" />
      </header>

      <div className="space-y-6 md:grid md:grid-cols-12 md:items-start md:gap-6 md:space-y-0">
        <section className="space-y-3 md:col-span-6" aria-labelledby="appearance">
          <h2 id="appearance" className="text-heading font-semibold text-text">
            Apparence
          </h2>
          <div className="space-y-4 rounded-md border border-border bg-surface p-4">
            <div>
              <p className="text-body font-semibold text-text">Thème</p>
              <p className="mt-0.5 text-caption text-muted">Choisis l&apos;apparence de l&apos;app</p>
            </div>
            <ThemeSelector current={theme} />
          </div>
        </section>

        <section className="space-y-3 md:col-span-6" aria-labelledby="account">
          <h2 id="account" className="text-heading font-semibold text-text">
            Compte
          </h2>

          <div className="flex items-center gap-3.5 rounded-md border border-border bg-surface p-4">
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-border bg-bg text-primary"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-5"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </span>
            <div className="min-w-0">
              <p className="text-caption text-muted">Adresse email</p>
              <p className="truncate text-body font-semibold text-text">{user.email}</p>
            </div>
          </div>

          <form action={logoutAction}>
            <button
              type="submit"
              className="flex min-h-11 w-full items-center justify-center rounded-sm border border-border bg-surface px-5 text-body font-semibold text-text transition-colors duration-150 hover:border-primary"
            >
              Se déconnecter
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
