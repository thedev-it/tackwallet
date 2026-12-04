"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { db } from "@/lib/db";
import { parseDateOnly } from "@/lib/dates";
import { fieldErrorsFrom, readField, type FormState } from "@/lib/form";
import { getCurrentUser } from "@/lib/session";
import { getWalletSummary } from "@/features/wallets/queries";
import { transactionInputSchema } from "./schema";

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "P2002"
  );
}

function readTransactionForm(formData: FormData) {
  return {
    type: readField(formData, "type"),
    amount: readField(formData, "amount"),
    walletId: readField(formData, "walletId"),
    categoryId: readField(formData, "categoryId"),
    occurredAt: readField(formData, "occurredAt"),
    requestId: readField(formData, "requestId"),
  };
}

function revalidateLedger() {
  revalidatePath("/");
  revalidatePath("/transactions");
}

export async function createTransactionAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/connexion");

  const parsed = transactionInputSchema.safeParse(readTransactionForm(formData));
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  const input = parsed.data;

  // Autorisation : le portefeuille et la catégorie doivent appartenir à l'utilisateur.
  const [wallet, category] = await Promise.all([
    db.wallet.findFirst({
      where: { id: input.walletId, userId: user.id },
      select: { id: true },
    }),
    db.category.findFirst({
      where: { id: input.categoryId, userId: user.id, kind: input.type },
      select: { id: true },
    }),
  ]);

  if (!wallet) return { fieldErrors: { walletId: ["Choisis un portefeuille valide."] } };
  if (!category) return { fieldErrors: { categoryId: ["Choisis une catégorie valide."] } };

  try {
    await db.$transaction(async (tx) => {
      await tx.transaction.create({
        data: {
          userId: user.id,
          walletId: wallet.id,
          categoryId: category.id,
          type: input.type,
          amount: input.amount,
          occurredAt: parseDateOnly(input.occurredAt),
          requestId: input.requestId,
        },
      });
    });
  } catch (error) {
    // Double appui sur « Valider » : la contrainte (userId, requestId) absorbe le doublon.
    if (!isUniqueViolation(error)) throw error;
  }

  revalidateLedger();

  // Avertissement non bloquant si la dépense fait passer le solde sous zéro.
  const summary = await getWalletSummary(user.id, wallet.id);
  const warning = summary && summary.balance < 0 ? "&solde=negatif" : "";

  redirect(`/?ok=ajoute${warning}`);
}

export async function updateTransactionAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/connexion");

  const transactionId = readField(formData, "transactionId");
  if (!transactionId) return { error: "Transaction introuvable." };

  const existing = await db.transaction.findFirst({
    where: { id: transactionId, userId: user.id },
    select: { id: true, requestId: true },
  });
  if (!existing) return { error: "Transaction introuvable." };

  const parsed = transactionInputSchema.safeParse({
    ...readTransactionForm(formData),
    requestId: existing.requestId,
  });
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  const input = parsed.data;

  const [wallet, category] = await Promise.all([
    db.wallet.findFirst({
      where: { id: input.walletId, userId: user.id },
      select: { id: true },
    }),
    db.category.findFirst({
      where: { id: input.categoryId, userId: user.id, kind: input.type },
      select: { id: true },
    }),
  ]);

  if (!wallet) return { fieldErrors: { walletId: ["Choisis un portefeuille valide."] } };
  if (!category) return { fieldErrors: { categoryId: ["Choisis une catégorie valide."] } };

  await db.$transaction(async (tx) => {
    // `updateMany` avec `userId` : un utilisateur ne modifie jamais la ligne d'un autre.
    const result = await tx.transaction.updateMany({
      where: { id: transactionId, userId: user.id },
      data: {
        walletId: wallet.id,
        categoryId: category.id,
        type: input.type,
        amount: input.amount,
        occurredAt: parseDateOnly(input.occurredAt),
      },
    });

    if (result.count === 0) throw new Error("Transaction introuvable");
  });

  revalidateLedger();
  revalidatePath(`/transactions/${transactionId}`);

  const summary = await getWalletSummary(user.id, wallet.id);
  const warning = summary && summary.balance < 0 ? "&solde=negatif" : "";

  redirect(`/transactions?ok=modifie${warning}`);
}

export async function deleteTransactionAction(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/connexion");

  const transactionId = readField(formData, "transactionId");
  if (!transactionId) redirect("/transactions");

  await db.$transaction(async (tx) => {
    await tx.transaction.deleteMany({ where: { id: transactionId, userId: user.id } });
  });

  revalidateLedger();
  redirect("/transactions?ok=supprime");
}
