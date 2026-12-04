import { describe, expect, it } from "vitest";

import {
  computeBalance,
  computeBalances,
  type LedgerEntry,
  type WalletLike,
} from "@/features/transactions/balance";

/** PRNG déterministe : le test reste reproductible d'une exécution à l'autre. */
function mulberry32(seed: number) {
  let state = seed;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const WALLETS: WalletLike[] = [
  { id: "airtel", initialBalance: 50000 },
  { id: "mtn", initialBalance: 0 },
  { id: "cash", initialBalance: 12345 },
];

describe("règle du solde", () => {
  it("applique l'exemple de l'US-05 : 50 000 − 5 000 + 20 000 = 65 000", () => {
    const entries: LedgerEntry[] = [
      { walletId: "airtel", type: "EXPENSE", amount: 5000 },
      { walletId: "airtel", type: "INCOME", amount: 20000 },
    ];

    expect(computeBalance(50000, entries)).toBe(65000);
  });

  it("autorise un solde négatif", () => {
    expect(
      computeBalance(1000, [{ walletId: "airtel", type: "EXPENSE", amount: 5000 }]),
    ).toBe(-4000);
  });

  it("ne compte pas les transactions d'un portefeuille inconnu", () => {
    const balances = computeBalances(WALLETS, [
      { walletId: "inconnu", type: "INCOME", amount: 999999 },
    ]);

    expect(balances).toEqual({ airtel: 50000, mtn: 0, cash: 12345 });
  });

  it("recalcule correctement un changement de portefeuille et une suppression", () => {
    const entries: LedgerEntry[] = [
      { walletId: "airtel", type: "EXPENSE", amount: 5000 },
      { walletId: "mtn", type: "INCOME", amount: 7000 },
    ];

    const before = computeBalances(WALLETS, entries);
    expect(before.airtel).toBe(45000);
    expect(before.mtn).toBe(7000);

    // La transaction passe d'Airtel à MTN.
    const moved: LedgerEntry[] = [
      { walletId: "mtn", type: "EXPENSE", amount: 5000 },
      { walletId: "mtn", type: "INCOME", amount: 7000 },
    ];
    const afterMove = computeBalances(WALLETS, moved);
    expect(afterMove.airtel).toBe(50000);
    expect(afterMove.mtn).toBe(2000);

    // La seconde transaction est supprimée.
    const afterDelete = computeBalances(WALLETS, moved.slice(0, 1));
    expect(afterDelete.mtn).toBe(-5000);
  });

  it("reste exact après 100 transactions aléatoires", () => {
    const random = mulberry32(20261204);
    const entries: LedgerEntry[] = [];
    const expected: Record<string, number> = {
      airtel: 50000,
      mtn: 0,
      cash: 12345,
    };

    for (let index = 0; index < 100; index += 1) {
      const wallet = WALLETS[Math.floor(random() * WALLETS.length)];
      const type = random() < 0.65 ? "EXPENSE" : "INCOME";
      const amount = 1 + Math.floor(random() * 250000);

      entries.push({ walletId: wallet.id, type, amount });
      expected[wallet.id] += type === "INCOME" ? amount : -amount;
    }

    const balances = computeBalances(WALLETS, entries);

    expect(balances).toEqual(expected);
    for (const wallet of WALLETS) {
      expect(Number.isInteger(balances[wallet.id])).toBe(true);
      expect(balances[wallet.id]).toBe(
        computeBalance(
          wallet.initialBalance,
          entries.filter((entry) => entry.walletId === wallet.id),
        ),
      );
    }
  });
});
