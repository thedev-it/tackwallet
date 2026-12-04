"use server";

import { getCurrentUser } from "@/lib/session";
import { listTransactions, type TransactionPage } from "./queries";

export async function loadMoreTransactionsAction(
  cursor: string | null,
): Promise<TransactionPage> {
  const user = await getCurrentUser();
  if (!user) return { items: [], nextCursor: null };

  return listTransactions(user.id, { cursor });
}
