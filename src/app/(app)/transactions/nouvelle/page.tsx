import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { todayInAppZone } from "@/lib/dates";
import { requireUser } from "@/lib/session";
import { getUserCategories } from "@/features/categories/queries";
import { TransactionForm } from "@/features/transactions/components/transaction-form";
import { createTransactionAction } from "@/features/transactions/actions";
import { getFormDefaults } from "@/features/transactions/queries";
import { getUserWallets } from "@/features/wallets/queries";

export const metadata: Metadata = { title: "Nouvelle transaction" };

export default async function NewTransactionPage() {
  const user = await requireUser();

  const [wallets, categories, defaults] = await Promise.all([
    getUserWallets(user.id),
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
    <div className="space-y-5">
      <header className="flex items-center justify-between">
        <h1 className="text-title">Nouvelle transaction</h1>
        <Link href="/" className="text-caption text-muted underline-offset-4 hover:underline">
          Fermer
        </Link>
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
