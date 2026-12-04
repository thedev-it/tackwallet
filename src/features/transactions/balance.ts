/**
 * Règle métier critique : solde = solde initial + revenus − dépenses.
 *
 * Le solde est TOUJOURS recalculé à partir des transactions (aucun solde stocké,
 * donc aucune dérive possible). Ce module est pur : c'est ce qui garantit le
 * critère « solde exact à 100 % » et le test des 100 transactions aléatoires.
 */

export type LedgerEntry = {
  walletId: string;
  type: "EXPENSE" | "INCOME";
  amount: number;
};

export type WalletLike = {
  id: string;
  initialBalance: number;
};

export function balanceDelta(entry: LedgerEntry): number {
  return entry.type === "INCOME" ? entry.amount : -entry.amount;
}

export function computeBalance(initialBalance: number, entries: readonly LedgerEntry[]): number {
  return entries.reduce((total, entry) => total + balanceDelta(entry), initialBalance);
}

export function computeBalances(
  wallets: readonly WalletLike[],
  entries: readonly LedgerEntry[],
): Record<string, number> {
  const balances: Record<string, number> = {};

  for (const wallet of wallets) {
    balances[wallet.id] = wallet.initialBalance;
  }

  for (const entry of entries) {
    if (!(entry.walletId in balances)) continue;
    balances[entry.walletId] += balanceDelta(entry);
  }

  return balances;
}
