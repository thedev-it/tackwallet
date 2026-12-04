import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Notice } from "@/components/ui/notice";
import { primaryButtonClass } from "@/components/ui/styles";
import { requireUser } from "@/lib/session";
import { listTransactions } from "@/features/transactions/queries";
import { TransactionRow } from "@/features/transactions/components/transaction-row";
import { WalletCards } from "@/features/wallets/components/wallet-cards";
import { getWalletSummaries } from "@/features/wallets/queries";

export const metadata: Metadata = { title: "Accueil" };

type HomeSearchParams = Promise<{ ok?: string; solde?: string; libelle?: string }>;

export default async function HomePage({ searchParams }: { searchParams: HomeSearchParams }) {
  const user = await requireUser();
  const params = await searchParams;

  const wallets = await getWalletSummaries(user.id);
  if (wallets.length === 0) redirect("/portefeuilles");

  const { items } = await listTransactions(user.id, { take: 5 });

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-title">Mes portefeuilles</h1>
        <Link
          href="/parametres"
          className="text-caption text-muted underline-offset-4 hover:underline"
        >
          Réglages
        </Link>
      </header>

      <div className="space-y-3">
        {params.ok === "ajoute" ? <Notice tone="success">Transaction enregistrée.</Notice> : null}
        {params.ok === "portefeuilles" ? (
          <Notice tone="success">
            Portefeuilles prêts{params.libelle ? ` : ${params.libelle}` : ""}.
          </Notice>
        ) : null}
        {params.solde === "negatif" ? (
          <Notice tone="warning">
            Un de tes soldes est négatif. Tu peux corriger la transaction depuis l&apos;historique.
          </Notice>
        ) : null}
      </div>

      <WalletCards wallets={wallets} />

      <section aria-labelledby="recent-transactions">
        <div className="mb-1 flex items-center justify-between">
          <h2 id="recent-transactions" className="text-heading">
            Dernières transactions
          </h2>
          <Link
            href="/transactions"
            className="text-caption text-muted underline-offset-4 hover:underline"
          >
            Tout voir
          </Link>
        </div>

        {items.length === 0 ? (
          <div className="rounded-md border border-border bg-surface p-4">
            <p className="text-body">Aucune transaction pour l&apos;instant.</p>
            <p className="mt-1 text-caption text-muted">
              Enregistre une dépense ou un revenu pour démarrer.
            </p>
            <Link
              href="/transactions/nouvelle"
              className={`${primaryButtonClass} mt-4`}
            >
              Ajouter ma première transaction
            </Link>
          </div>
        ) : (
          <ul>
            {items.map((transaction) => (
              <li key={transaction.id}>
                <TransactionRow transaction={transaction} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
