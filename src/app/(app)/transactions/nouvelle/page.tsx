import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { getUserCategories } from "@/features/categories/queries";
import { createTransactionAction } from "@/features/transactions/actions";
import { TransactionForm } from "@/features/transactions/components/transaction-form";
import { getFormDefaults } from "@/features/transactions/queries";
import { getWalletSummaries } from "@/features/wallets/queries";
import { todayInAppZone } from "@/lib/dates";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Nouvelle transaction" };

export default async function NewTransactionPage() {
  const user = await requireUser();

  const [wallets, categories, defaults] = await Promise.all([
    getWalletSummaries(user.id),
    getUserCategories(user.id),
    getFormDefaults(user.id),
  ]);

  if (wallets.length === 0) redirect("/portefeuilles");

  const defaultType = defaults.lastUsed?.type ?? "EXPENSE";

  const defaultWalletId =
    wallets.find((wallet) => wallet.id === defaults.lastUsed?.walletId)?.id ??
    defaults.firstWalletId ??
    wallets[0].id;

  const categoriesOfType = categories.filter((category) => category.kind === defaultType);

  const defaultCategoryId =
    categoriesOfType.find((category) => category.id === defaults.lastUsed?.categoryId)?.id ??
    categoriesOfType.find(
      (category) =>
        category.id ===
        (defaultType === "EXPENSE"
          ? defaults.firstExpenseCategoryId
          : defaults.firstIncomeCategoryId),
    )?.id ??
    categoriesOfType[0]?.id ??
    "";

  return (
    <div className="space-y-5 md:mx-auto md:max-w-lg">
      <header className="flex items-center justify-between rounded-sm border border-border bg-surface px-3 py-2.5">
        <Link
          href="/"
          aria-label="Fermer"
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
        <h1 className="text-body font-semibold text-text">Nouvelle transaction</h1>
        <span aria-hidden="true" className="w-10" />
      </header>

      <TransactionForm
        action={createTransactionAction}
        wallets={wallets}
        categories={categories}
        defaultType={defaultType}
        defaultWalletId={defaultWalletId}
        defaultCategoryId={defaultCategoryId}
        defaultDate={todayInAppZone()}
        requestId={crypto.randomUUID()}
        submitLabel="Valider"
      />
    </div>
  );
}
