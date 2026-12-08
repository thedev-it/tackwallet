import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Notice } from "@/components/ui/notice";
import { TransactionList } from "@/features/transactions/components/transaction-list";
import { listTransactions } from "@/features/transactions/queries";
import { getUserWallets } from "@/features/wallets/queries";
import { requireUser } from "@/lib/session";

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
    <div className="space-y-6 md:mx-auto md:max-w-2xl">
      <header>
        <p className="text-caption text-muted">Transactions</p>
        <h1 className="mt-0.5 text-[26px] leading-tight font-bold text-text">Historique</h1>
      </header>

      {params.ok === "modifie" || params.ok === "supprime" || params.solde === "negatif" ? (
        <div className="space-y-3">
          {params.ok === "modifie" ? <Notice tone="success">Transaction modifiée.</Notice> : null}
          {params.ok === "supprime" ? <Notice tone="success">Transaction supprimée.</Notice> : null}
          {params.solde === "negatif" ? (
            <Notice tone="warning">
              Un de tes soldes est négatif. Tu peux corriger la transaction.
            </Notice>
          ) : null}
        </div>
      ) : null}

      {items.length === 0 ? (
        <div className="flex min-h-[55vh] flex-col items-center justify-center px-4 text-center">
          <div
            aria-hidden="true"
            className="mb-4 flex h-12 w-12 items-center justify-center rounded-sm border border-border bg-surface text-primary"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-5"
            >
              <circle cx="12" cy="12" r="9" />
              <polyline points="12 7 12 12 15.5 14" />
            </svg>
          </div>
          <p className="text-body font-semibold text-text">Aucune transaction</p>
          <p className="mt-1 max-w-xs text-caption text-muted">
            Ajoute ta première dépense ou ton premier revenu.
          </p>
          <Link
            href="/transactions/nouvelle"
            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-sm border border-border bg-surface px-5 text-body font-medium text-text transition-colors duration-150 hover:border-primary"
          >
            Ajouter ma première transaction
          </Link>
        </div>
      ) : (
        <TransactionList initialItems={items} initialCursor={nextCursor} />
      )}
    </div>
  );
}
