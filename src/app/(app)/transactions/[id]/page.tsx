import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { toDateInputValue } from "@/lib/dates";
import { requireUser } from "@/lib/session";
import { getUserCategories } from "@/features/categories/queries";
import { updateTransactionAction } from "@/features/transactions/actions";
import { DeleteTransaction } from "@/features/transactions/components/delete-transaction";
import { TransactionForm } from "@/features/transactions/components/transaction-form";
import { getTransaction } from "@/features/transactions/queries";
import { getUserWallets } from "@/features/wallets/queries";

export const metadata: Metadata = { title: "Modifier la transaction" };

export default async function EditTransactionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser();

  // Filtré par userId : la transaction d'un autre utilisateur répond 404.
  const transaction = await getTransaction(user.id, id);
  if (!transaction) notFound();

  const [wallets, categories] = await Promise.all([
    getUserWallets(user.id),
    getUserCategories(user.id),
  ]);

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-title">Modifier</h1>
        <Link
          href="/transactions"
          className="text-caption text-muted underline-offset-4 hover:underline"
        >
          Fermer
        </Link>
      </header>

      <TransactionForm
        action={updateTransactionAction}
        wallets={wallets}
        categories={categories}
        defaultType={transaction.type}
        defaultWalletId={transaction.walletId}
        defaultCategoryId={transaction.categoryId}
        defaultDate={toDateInputValue(transaction.occurredAt)}
        defaultAmount={transaction.amount}
        transactionId={transaction.id}
        submitLabel="Enregistrer"
      />

      <DeleteTransaction transactionId={transaction.id} />
    </div>
  );
}
