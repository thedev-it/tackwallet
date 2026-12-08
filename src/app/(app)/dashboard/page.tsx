import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { getWalletSummaries } from "@/features/wallets/queries";
import { listTransactions } from "@/features/transactions/queries";
import { formatFcfa, formatSignedFcfa } from "@/lib/money";
import { walletLabel } from "@/features/wallets/wallet-meta";
import Link from "next/link";

export const metadata: Metadata = { title: "Tableau de bord" };

type DashboardSearchParams = Promise<{ ok?: string }>;

export default async function DashboardPage({ searchParams }: { searchParams: DashboardSearchParams }) {
  const user = await requireUser();
  const params = await searchParams;

  const wallets = await getWalletSummaries(user.id);

  // Calculate total and monthly expenses
  const { items } = await listTransactions(user.id, { take: 30 });

  const totalBalance = wallets.reduce((sum, w) => sum + w.balance, 0);

  const monthlyExpenses = items
    .filter((t) => t.type === "EXPENSE")
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-title">Tableau de bord</h1>
        <Link
          href="/transactions"
          className="text-caption text-muted underline-offset-4 hover:underline"
        >
          Voir tout
        </Link>
      </header>

      <section aria-labelledby="total-balance">
        <h2 id="total-balance" className="text-heading">Solde total</h2>
        <p className="text-4xl font-bold text-body">
          {formatSignedFcfa(totalBalance, "EXPENSE") >= 0 ? formatFcfa(totalBalance) : formatSignedFcfa(totalBalance, "EXPENSE")}
        </p>
      </section>

      <section aria-labelledby="monthly-expenses">
        <h2 id="monthly-expenses" className="text-heading">Dépenses du mois</h2>
        <p className="text-xl text-caption">
          {formatFcfa(monthlyExpenses)}
        </p>
      </section>

      {wallets.length > 0 && (
        <section aria-labelledby="wallet-breakdown">
          <h2 id="wallet-breakdown" className="text-heading">
            Répartition par portefeuille
          </h2>
          <ul className="space-y-3">
            {wallets.map((wallet) => (
              <li key={wallet.id} className="flex items-center justify-between p-3 rounded-md border border-border">
                <span className="text-body font-medium">
                  {walletLabel(wallet.type)}</span
                >
                <span className="text-caption text-muted">
                  {formatFcfa(wallet.balance)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {wallets.length > 0 && (
        <section aria-labelledby="recent-transactions">
          <h2 id="recent-transactions" className="text-heading">
            Dernières transactions
          </h2>
          <ul className="space-y-3 max-h-80 overflow-y-auto">
            {items
              .slice(0, 10)
              .map((transaction) => (
                <li key={transaction.id} className="flex items-center justify-between p-2 rounded-md border border-border">
                  <div className="flex items-center gap-3">
                    <span className={`shrink-0 ${transaction.type === "INCOME" ? "text-accent" : "text-text"}`}>
                      {formatSignedFcfa(transaction.amount, transaction.type)}
                    </span>
                    <div className="flex flex-col">
                      <p className="text-caption text-body truncate">
                        {transaction.category.name}
                      </p>
                      <p className="text-caption text-muted">
                        {formatDate(transaction.occurredAt)}
                      </p>
                    </div>
                  </div>
                  <span className="text-caption text-muted">
                    {walletLabel(transaction.wallet.type)}
                  </span>
                </li>
              ))}
          </ul>
        </section>
      )}

      {params.ok === "ajoute" ? (
        <div className="mt-4 text-center">
          <p className="text-caption text-success">Transaction enregistrée.</p>
        </div>
      ) : null}
    </div>
  );
}