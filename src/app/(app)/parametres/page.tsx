import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";

import { secondaryButtonClass } from "@/components/ui/styles";
import { logoutAction } from "@/features/auth/actions";
import { ThemeSelector } from "@/features/theme/components/theme-selector";
import { THEME_COOKIE, themeOrDefault } from "@/features/theme/theme";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Réglages" };

export default async function SettingsPage() {
  const user = await requireUser();
  const store = await cookies();
  const theme = themeOrDefault(store.get(THEME_COOKIE)?.value);

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <h1 className="text-title">Réglages</h1>
        <Link href="/" className="text-caption text-muted underline-offset-4 hover:underline">
          Retour
        </Link>
      </header>

      <section className="space-y-3" aria-labelledby="appearance">
        <h2 id="appearance" className="text-heading">
          Apparence
        </h2>
        <ThemeSelector current={theme} />
        <p className="text-caption text-muted">
          En mode Auto, Trackwall suit le thème de ton téléphone.
        </p>
      </section>

      <section className="space-y-3" aria-labelledby="wallets-link">
        <h2 id="wallets-link" className="text-heading">
          Portefeuilles
        </h2>
        <Link href="/portefeuilles" className={secondaryButtonClass}>
          Gérer mes portefeuilles
        </Link>
      </section>

      <section className="space-y-3" aria-labelledby="account">
        <h2 id="account" className="text-heading">
          Compte
        </h2>
        <p className="text-caption text-muted">{user.email}</p>
        <form action={logoutAction}>
          <button type="submit" className={secondaryButtonClass}>
            Se déconnecter
          </button>
        </form>
      </section>
    </div>
  );
}
