import type { WalletType } from "@prisma/client";

import { db } from "@/lib/db";
import { computeBalances, type LedgerEntry } from "@/features/transactions/balance";

export type WalletSummary = {
  id: string;
  type: WalletType;
  initialBalance: number;
  balance: number;
};

export type WalletOption = {
  id: string;
  type: WalletType;
};

export async function getUserWallets(userId: string): Promise<WalletOption[]> {
  return db.wallet.findMany({
    where: { userId },
    select: { id: true, type: true },
    orderBy: { createdAt: "asc" },
  });
}

/**
 * Solde = solde initial + revenus − dépenses, calculé depuis les transactions.
 * Aucun solde n'est stocké : il ne peut donc pas dériver.
 */
export async function getWalletSummaries(userId: string): Promise<WalletSummary[]> {
  const [wallets, grouped] = await Promise.all([
    db.wallet.findMany({
      where: { userId },
      select: { id: true, type: true, initialBalance: true },
      orderBy: { createdAt: "asc" },
    }),
    db.transaction.groupBy({
      by: ["walletId", "type"],
      where: { userId },
      _sum: { amount: true },
    }),
  ]);

  const entries: LedgerEntry[] = grouped.map((group) => ({
    walletId: group.walletId,
    type: group.type,
    amount: group._sum.amount ?? 0,
  }));

  const balances = computeBalances(wallets, entries);

  return wallets.map((wallet) => ({
    ...wallet,
    balance: balances[wallet.id] ?? wallet.initialBalance,
  }));
}

export async function getWalletSummary(
  userId: string,
  walletId: string,
): Promise<WalletSummary | null> {
  const wallets = await getWalletSummaries(userId);
  return wallets.find((wallet) => wallet.id === walletId) ?? null;
}
