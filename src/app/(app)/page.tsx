import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Notice } from "@/components/ui/notice";
import { TransactionRow } from "@/features/transactions/components/transaction-row";
import { listTransactions } from "@/features/transactions/queries";
import { WalletCards } from "@/features/wallets/components/wallet-cards";
import { getWalletSummaries } from "@/features/wallets/queries";
import { formatFcfa } from "@/lib/money";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Accueil" };

type HomeSearchParams = Promise<{ ok?: string; solde?: string; libelle?: string }>;

function greetingFromEmail(email: string): { name: string; initial: string } {
  const local = email.split("@")[0] ?? "";
  const firstPart = local.split(/[._-]/)[0] ?? local;
  const cleaned = firstPart.trim();
  if (!cleaned) return { name: "toi", initial: "T" };
  const name = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  return { name, initial: name.charAt(0).toUpperCase() };
}

export default async function HomePage({ searchParams }: { searchParams: HomeSearchParams }) {
  const user = await requireUser();
  const params = await searchParams;

  const wallets = await getWalletSummaries(user.id);
  if (wallets.length === 0) redirect("/portefeuilles");

  const { items } = await listTransactions(user.id, { take: 5 });
  const totalBalance = wallets.reduce((sum, wallet) => sum + wallet.balance, 0);
  const { name, initial } = greetingFromEmail(user.email);

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-caption text-muted">Bonjour,</p>
          <h1 className="truncate text-[24px] leading-tight font-bold text-text">{name}</h1>
        </div>
        <Link
          href="/parametres"
          aria-label="Réglages"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-body font-semibold text-primary transition-colors duration-150 hover:border-primary"
        >
          {initial}
        </Link>
      </header>

      {params.ok === "ajoute" || params.ok === "portefeuilles" || params.solde === "negatif" ? (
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
      ) : null}

      <div className="space-y-6 lg:grid lg:grid-cols-12 lg:items-start lg:gap-6 lg:space-y-0">
        <div className="space-y-6 lg:col-span-5">
          <section
            aria-label="Solde total"
            className="rounded-md border border-border bg-surface p-5"
          >
            <p className="text-caption text-muted">Solde total</p>
            <p className="mt-1.5 text-display font-bold tabular-nums text-text">
              {formatFcfa(totalBalance)}
            </p>
            <p className="mt-1.5 text-caption text-muted">
              {totalBalance < 0 ? "Ton solde total est négatif" : "Tous tes portefeuilles"}
            </p>
          </section>

          <section aria-labelledby="my-wallets" className="space-y-3">
            <h2 id="my-wallets" className="text-heading font-semibold text-text">
              Mes portefeuilles
            </h2>
            <WalletCards wallets={wallets} />
          </section>
        </div>

        <section aria-labelledby="recent-transactions" className="space-y-3 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 id="recent-transactions" className="text-heading font-semibold text-text">
              Transactions récentes
            </h2>
            <Link
              href="/transactions"
              className="text-caption font-medium text-primary underline-offset-4 hover:underline"
            >
              Tout voir
            </Link>
          </div>

          {items.length === 0 ? (
            <div className="rounded-md border border-border bg-surface px-5 py-10 text-center">
              <div
                aria-hidden="true"
                className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-sm border border-border bg-bg text-primary"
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
              <p className="text-body font-semibold text-text">Rien à afficher pour l&apos;instant</p>
              <p className="mt-1 text-caption text-muted">
                Ajoute ta première transaction pour commencer.
              </p>
              <Link
                href="/transactions/nouvelle"
                className="mt-5 inline-flex min-h-11 items-center justify-center rounded-sm border border-border bg-bg px-5 text-body font-medium text-text transition-colors duration-150 hover:border-primary"
              >
                Ajouter une transaction
              </Link>
            </div>
          ) : (
            <ul className="rounded-md border border-border bg-surface px-4 [&>li:last-child>a]:border-b-0">
              {items.map((transaction) => (
                <li key={transaction.id}>
                  <TransactionRow transaction={transaction} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
