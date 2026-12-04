import { describe, expect, it } from "vitest";

import { amountInputSchema, initialBalanceSchema, transactionInputSchema } from "../schema";

describe("amountInputSchema", () => {
  it("accepte un entier positif, espaces compris", () => {
    expect(amountInputSchema.parse("125000")).toBe(125000);
    expect(amountInputSchema.parse("125 000")).toBe(125000);
  });

  it("refuse un montant vide, nul, négatif ou décimal", () => {
    expect(amountInputSchema.safeParse("").success).toBe(false);
    expect(amountInputSchema.safeParse("0").success).toBe(false);
    expect(amountInputSchema.safeParse("-500").success).toBe(false);
    expect(amountInputSchema.safeParse("12,5").success).toBe(false);
    expect(amountInputSchema.safeParse("12.5").success).toBe(false);
    expect(amountInputSchema.safeParse("abc").success).toBe(false);
  });
});

describe("initialBalanceSchema", () => {
  it("accepte 0 et les entiers positifs", () => {
    expect(initialBalanceSchema.parse("0")).toBe(0);
    expect(initialBalanceSchema.parse("50 000")).toBe(50000);
  });

  it("refuse une valeur vide, décimale ou négative", () => {
    expect(initialBalanceSchema.safeParse("").success).toBe(false);
    expect(initialBalanceSchema.safeParse("1,5").success).toBe(false);
    expect(initialBalanceSchema.safeParse("-1").success).toBe(false);
  });
});

describe("transactionInputSchema", () => {
  const valid = {
    type: "EXPENSE",
    amount: "5 000",
    walletId: "wallet_1",
    categoryId: "category_1",
    occurredAt: "2026-12-04",
    requestId: "0b9f41a4-8f0c-4f45-9b3c-1b6f7a1e4d21",
  };

  it("accepte une dépense valide", () => {
    const parsed = transactionInputSchema.parse(valid);
    expect(parsed.amount).toBe(5000);
    expect(parsed.occurredAt).toBe("2026-12-04");
  });

  it("refuse une date mal formée ou impossible", () => {
    expect(transactionInputSchema.safeParse({ ...valid, occurredAt: "04/12/2026" }).success).toBe(
      false,
    );
    expect(transactionInputSchema.safeParse({ ...valid, occurredAt: "2026-13-45" }).success).toBe(
      false,
    );
  });

  it("refuse un type inconnu", () => {
    expect(transactionInputSchema.safeParse({ ...valid, type: "TRANSFER" }).success).toBe(false);
  });
});
