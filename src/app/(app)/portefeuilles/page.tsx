import type { Metadata } from "next";
import Link from "next/link";

import { requireUser } from "@/lib/session";
import { WalletCards } from "@/features/wallets/components/wallet-cards";
import { WalletSetupForm } from "@/features/wallets/components/wallet-setup-form";
import { getWalletSummaries } from "@/features/wallets/queries";

export const metadata: Metadata = { title: "Portefeuilles" };

export default async function WalletsPage() {
  const user = await requireUser();
  const wallets = await getWalletSummaries(user.id);

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-title">Mes portefeuilles</h1>
        {wallets.length > 0 ? (
          <Link href="/" className="text-caption text-muted underline-offset-4 hover:underline">
            Retour
          </Link>
        ) : null}
      </header>

      {wallets.length > 0 ? <WalletCards wallets={wallets} /> : null}

      <section className="space-y-3" aria-labelledby="wallet-setup">
        <div>
          <h2 id="wallet-setup" className="text-heading">
            {wallets.length > 0 ? "Ajouter un portefeuille" : "Quels portefeuilles utilises-tu ?"}
          </h2>
          <p className="mt-1 text-caption text-muted">
            Coche ceux que tu utilises et indique ce qu&apos;il y a dessus aujourd&apos;hui. Le
            solde initial n&apos;apparaît pas dans l&apos;historique.
          </p>
        </div>

        <WalletSetupForm existingTypes={wallets.map((wallet) => wallet.type)} />
      </section>
    </div>
  );
}
