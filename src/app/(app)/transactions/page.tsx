import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Notice } from "@/components/ui/notice";
import { primaryButtonClass } from "@/components/ui/styles";
import { requireUser } from "@/lib/session";
import { TransactionList } from "@/features/transactions/components/transaction-list";
import { listTransactions } from "@/features/transactions/queries";
import { getUserWallets } from "@/features/wallets/queries";

export const metadata: Metadata = { title: "Historique" };

type HistorySearchParams = Promise<{ ok?: string; solde?: string }>;

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: HistorySearchParams;
}) {
  const user = await requireUser();
  const params = await searchParams;

  const wallets = await getUserWallets(user.id);
  if (wallets.length === 0) redirect("/portefeuilles");

  const { items, nextCursor } = await listTransactions(user.id);

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between">
        <h1 className="text-title">Historique</h1>
        <Link href="/parametres" className="text-caption text-muted underline-offset-4 hover:underline">
          Réglages
        </Link>
      </header>

      <div className="space-y-3">
        {params.ok === "modifie" ? <Notice tone="success">Transaction modifiée.</Notice> : null}
        {params.ok === "supprime" ? <Notice tone="success">Transaction supprimée.</Notice> : null}
        {params.solde === "negatif" ? (
          <Notice tone="warning">
            Un de tes soldes est négatif. Tu peux corriger la transaction.
          </Notice>
        ) : null}
      </div>

      {items.length === 0 ? (
        <div className="rounded-md border border-border bg-surface p-4">
          <p className="text-body">Aucune transaction pour l&apos;instant.</p>
          <p className="mt-1 text-caption text-muted">
            Ta première saisie prendra moins de 5 secondes.
          </p>
          <Link href="/transactions/nouvelle" className={`${primaryButtonClass} mt-4`}>
            Ajouter ma première transaction
          </Link>
        </div>
      ) : (
        <TransactionList initialItems={items} initialCursor={nextCursor} />
      )}
    </div>
  );
}
