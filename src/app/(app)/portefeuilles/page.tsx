import type { Metadata } from "next";
import Link from "next/link";

import { WalletCards } from "@/features/wallets/components/wallet-cards";
import { WalletSetupForm } from "@/features/wallets/components/wallet-setup-form";
import { getWalletSummaries } from "@/features/wallets/queries";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Tes portefeuilles" };

export default async function WalletsPage() {
  const user = await requireUser();
  const wallets = await getWalletSummaries(user.id);
  const isOnboarding = wallets.length === 0;

  return (
    <div className="space-y-6">
      {isOnboarding ? (
        <header className="rounded-sm border border-border bg-surface px-4 py-3 text-center">
          <p className="text-body font-semibold text-text">Tes portefeuilles</p>
        </header>
      ) : (
        <header className="flex items-center justify-between">
          <h1 className="text-title text-text">Tes portefeuilles</h1>
          <Link href="/" className="text-caption text-muted underline-offset-4 hover:underline">
            Retour
          </Link>
        </header>
      )}

      {!isOnboarding ? <WalletCards wallets={wallets} /> : null}

      <section className="space-y-5" aria-labelledby="wallet-setup">
        <div>
          {isOnboarding ? (
            <p className="text-caption font-semibold text-primary">Étape 1 sur 1</p>
          ) : null}
          <h1 id="wallet-setup" className="mt-1.5 text-[24px] leading-tight font-bold text-text">
            {isOnboarding ? "Où gardes-tu ton argent ?" : "Ajouter un portefeuille"}
          </h1>
          <p className="mt-1.5 text-body text-muted">
            Choisis au moins un portefeuille et indique son solde actuel.
          </p>
        </div>

        <WalletSetupForm existingTypes={wallets.map((wallet) => wallet.type)} />
      </section>
    </div>
  );
}
