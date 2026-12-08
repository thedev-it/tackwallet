import type { TransactionType, WalletType } from "@prisma/client";

import { db } from "@/lib/db";

export const TRANSACTIONS_PAGE_SIZE = 20;

export type TransactionListItem = {
  id: string;
  type: TransactionType;
  amount: number;
  occurredAt: Date;
  wallet: { id: string; type: WalletType };
  category: { id: string; name: string };
};

export type TransactionPage = {
  items: TransactionListItem[];
  nextCursor: string | null;
};

/** Tri : date de l'opération, puis heure de création (US-09). */
export async function listTransactions(
  userId: string,
  options: {
    cursor?: string | null;
    take?: number;
    walletId?: string;
    categoryId?: string;
    startDate?: string;
    endDate?: string;
  } = {},
): Promise<TransactionPage> {
  const take = options.take ?? TRANSACTIONS_PAGE_SIZE;
  const where: any = { userId };

  if (options.walletId) {
    where.walletId = options.walletId;
  }
  if (options.categoryId) {
    where.categoryId = options.categoryId;
  }
  if (options.startDate || options.endDate) {
    where.occurredAt = {};
    if (options.startDate) {
      where.occurredAt.gte = options.startDate;
    }
    if (options.endDate) {
      where.occurredAt.lte = options.endDate;
    }
  }

  const rows = await db.transaction.findMany({
    where,
    orderBy: [{ occurredAt: "desc" }, { createdAt: "desc" }, { id: "desc" }],
    take: take + 1,
    ...(options.cursor ? { cursor: { id: options.cursor }, skip: 1 } : {}),
    select: {
      id: true,
      type: true,
      amount: true,
      occurredAt: true,
      wallet: { select: { id: true, type: true } },
      category: { select: { id: true, name: true } },
    },
  });

  const hasMore = rows.length > take;
  const items = hasMore ? rows.slice(0, take) : rows;

  return {
    items,
    nextCursor: hasMore ? (items.at(-1)?.id ?? null) : null,
  };
}

export type TransactionDetail = {
  id: string;
  type: TransactionType;
  amount: number;
  occurredAt: Date;
  walletId: string;
  categoryId: string;
};

/** Toujours filtré par `userId` : un utilisateur ne lit jamais les données d'un autre. */
export async function getTransaction(
  userId: string,
  id: string,
): Promise<TransactionDetail | null> {
  return db.transaction.findFirst({
    where: { id, userId },
    select: {
      id: true,
      type: true,
      amount: true,
      occurredAt: true,
      walletId: true,
      categoryId: true,
    },
  });
}

export type FormDefaults = {
  lastUsed: { walletId: string; categoryId: string; type: TransactionType } | null;
  firstWalletId: string | null;
  firstExpenseCategoryId: string | null;
  firstIncomeCategoryId: string | null;
};

/** Valeurs par défaut du formulaire : dernière dépense, sinon premier portefeuille. */
export async function getFormDefaults(userId: string): Promise<FormDefaults> {
  const [firstWallet, lastTransaction, firstExpenseCategory, firstIncomeCategory] =
    await Promise.all([
      db.wallet.findFirst({ where: { userId }, select: { id: true }, orderBy: { createdAt: "asc" } }),
      db.transaction.findFirst({
        where: { userId },
        select: { walletId: true, categoryId: true, type: true },
        orderBy: { createdAt: "desc" },
      }),
      db.category.findFirst({
        where: { userId, kind: "EXPENSE" },
        select: { id: true },
        orderBy: { name: "asc" },
      }),
      db.category.findFirst({
        where: { userId, kind: "INCOME" },
        select: { id: true },
        orderBy: { name: "asc" },
      }),
    ]);

  return {
    lastUsed: lastTransaction,
    firstWalletId: firstWallet?.id ?? null,
    firstExpenseCategoryId: firstExpenseCategory?.id ?? null,
    firstIncomeCategoryId: firstIncomeCategory?.id ?? null,
  };
}
