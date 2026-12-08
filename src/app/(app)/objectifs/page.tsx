import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { getWalletSummaries } from "@/features/wallets/queries";
import { listTransactions } from "@/features/transactions/queries";
import { formatFcfa } from "@/lib/money";
import Link from "next/link";

export const metadata: Metadata = { title: "Objectifs" };

type ObjectifsSearchParams = Promise<{ ok?: string }>;

export default async function ObjectifsPage({ searchParams }: { searchParams: ObjectifsSearchParams }) {
  const user = await requireUser();
  const params = await searchParams;

  const wallets = await getWalletSummaries(user.id);

  // Get all transactions to calculate goal progress
  const { items } = await listTransactions(user.id, { take: 100 });

  // Calculate goals progress
  // Simple goal: save a target amount
  // We'll look at income vs expenses to show progress

  const totalIncome = items
    .filter((t) => t.type === "INCOME")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = items
    .filter((t) => t.type === "EXPENSE")
    .reduce((sum, t) => sum + t.amount, 0);

  const netSavings = totalIncome - totalExpenses;

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-title">Mes objectifs</h1>
        <Link
          href="/"
          className="text-caption text-muted underline-offset-4 hover:underline"
        >
          Accueil
        </Link>
      </header>

      {wallets.length > 0 && (
        <section aria-labelledby="net-savings">
          <h2 id="net-savings" className="text-heading">
            Épargne nette
          </h2>
          <p className="text-4xl font-bold text-body">
            {netSavings > 0 ? formatFcfa(netSavings) : formatFcfa(Math.abs(netSavings))}
          </p>
          <p className="text-caption text-muted">
            {netSavings > 0 ? "Épargne réalisée" : "Dépasse vos revenus"}
          </p>
        </section>
      )}

      {wallets.length > 0 && (
        <section aria-labelledby="progress-section">
          <h2 id="progress-section" className="text-heading">
            Progression visuelle
          </h2>
          <div className="space-y-4">
            {/* Default goal: save 10% of monthly income */}
            <div className="p-4 rounded-md border border-border bg-surface">
              <h3 className="text-caption font-medium mb-2">Objectif : 10 % des revenus</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-caption">
                  <span>Cible :</span>
                  <span>{formatFcfa(Math.round(totalIncome * 0.1))}</span>
                </div>
                <div className="h-2 bg-border rounded-full overflow-hidden">
                  <div
                    className={`h-full bg-primary rounded-full transition-width duration-500 ease-out ${netSavings > 0 ? `w-${Math.min(100, Math.max(0, (netSavings / (totalIncome * 0.1)) * 100))}%` : "w-0"}`}
                    style={{ width: netSavings > 0 ? Math.min(100, Math.max(0, (netSavings / (totalIncome * 0.1)) * 100)) + "%" : "0%" }}
                  >
                    {netSavings > 0 && (
                      <span className="absolute right-1 top-1 text-xs text-on-primary">{formatFcfa(netSavings)} / {formatFcfa(Math.round(totalIncome * 0.1))}</span>
                    )}
                  </div>
                </div>
                <div className="flex justify-between text-caption">
                  <span>Atteint :</span>
                  <span>{netSavings > 0 ? `${Math.round((netSavings / (totalIncome * 0.1)) * 100)} %` : "0 %"}</span>
                </div>
              </div>
            </div>

            {/* Second goal: balanced budget */}
            <div className="p-4 rounded-md border border-border bg-surface">
              <h3 className="text-caption font-medium mb-2">Budget équilibré</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-caption">
                  <span>Dépenses :</span>
                  <span>{formatFcfa(totalExpenses)}</span>
                </div>
                <div className="h-2 bg-border rounded-full overflow-hidden">
                  <div
                    className={`h-full bg-warning rounded-full transition-width duration-500 ease-out ${totalExpenses <= totalIncome ? `w-${Math.min(100, (totalExpenses / totalIncome) * 100)}%` : "w-100"}`}
                    style={{ width: totalExpenses <= totalIncome ? Math.min(100, (totalExpenses / totalIncome) * 100) + "%" : "100%" }}
                  >
                    {totalExpenses <= totalIncome && (
                      <span className="absolute right-1 top-1 text-xs text-on-primary">{formatFcfa(totalExpenses)} / {formatFcfa(totalIncome)}</span>
                    )}
                  </div>
                </div>
                <div className="flex justify-between text-caption">
                  <span>Reste :</span>
                  <span>{netSavings > 0 ? formatFcfa(netSavings) : "Négatif"}</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {params.ok === "ajoute" ? (
        <div className="mt-4 text-center">
          <p className="text-caption text-success">Objectif mis à jour.</p>
        </div>
      ) : null}
    </div>
  );
}