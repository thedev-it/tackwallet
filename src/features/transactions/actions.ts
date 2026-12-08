"use server";

import type { TransactionType, WalletType, CategoryKind, RecurrenceFrequency } from "@prisma/client";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/session";
import { ensureDefaultCategories } from "@/features/categories/queries";
import { readField, type FormState } from "@/lib/form";
import { z } from "zod";

const RECURRENCE_FREQUENCIES = ["DAILY", "WEEKLY", "MONTHLY"] as const;

const recurrenceFrequencySchema = z.enum(RECURRENCE_FREQUENCIES);
const amountSchema = z
  .string()
  .trim()
  .refine((value) => value.length > 0, "Indique un montant.")
  .refine((value) => /^\d+$/.test(value), "Le montant doit être un nombre entier de FCFA.")
  .refine((value) => Number.isInteger(Number(value)) && Number(value) > 0, "Le montant doit être supérieur à 0.")
  .transform((value) => Number(value));

const recurringTransactionInputSchema = z.object({
  type: z.enum(["EXPENSE", "INCOME"], "Choisis dépense ou revenu."),
  amount: amountSchema,
  walletId: z.string().min(1, "Choisis un portefeuille."),
  categoryId: z.string().min(1, "Choisis une catégorie."),
  frequency: recurrenceFrequencySchema,
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choisis une date."),
  endDate: z.string().optional(),
  requestId: z.string().min(8, "Requête invalide.").max(64, "Requête invalide."),
});

export async function setupRecurringTransactionAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/connexion");

  const parsed = recurringTransactionInputSchema.safeParse({
    type: formData.get("type"),
    amount: formData.get("amount"),
    walletId: formData.get("walletId"),
    categoryId: formData.get("categoryId"),
    frequency: formData.get("frequency"),
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate"),
    requestId: formData.get("requestId"),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.formErrors.fieldErrors };
  }

  const { type, amount, walletId, categoryId, frequency, startDate, endDate, requestId } =
    parsed.data;

  await db.$transaction(async (tx) => {
    // Create the recurring transaction template
    await tx.recurringTransaction.create({
      data: {
        userId: user.id,
        walletId,
        categoryId,
        type,
        amount,
        frequency: frequency as RecurrenceFrequency,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : undefined,
        isActive: true,
        requestId,
      },
    });

    // Create the first generated transaction
    const occurredAt = new Date(startDate);
    await tx.transaction.create({
      data: {
        userId: user.id,
        walletId,
        categoryId,
        type,
        amount,
        occurredAt,
        requestId,
      },
    });
  });

  revalidatePath("/");
  revalidatePath("/transactions");
  revalidatePath("/objectifs");

  redirect(`/?ok=ajoute`);
}

export async function generateRecurringTransactionsAction(): Promise<void> {
  // This would be called periodically (e.g., via cron) to generate
  // the next batch of recurring transactions
  const user = await getCurrentUser();
  if (!user) return;

  const now = new Date();

  // Find recurring transactions that need to be generated
  const recurring = await db.recurringTransaction.findMany({
    where: {
      userId: user.id,
      isActive: true,
    },
  });

  for (const rt of recurring) {
    const start = rt.startDate;
    const frequency = rt.frequency;
    const lastGenerated = rt.lastGeneratedAt;

    // Determine if we should generate a new transaction
    let shouldGenerate = false;
    let nextDate: Date;

    switch (frequency) {
      case "DAILY":
        if (!lastGenerated || new Date(lastGenerated).setHours(0, 0, 0, 0) < new Date(now).setHours(0, 0, 0, 0)) {
          shouldGenerate = true;
          nextDate = new Date();
        }
        break;
      case "WEEKLY":
        if (
          !lastGenerated ||
          new Date(lastGenerated).setHours(0, 0, 0, 0) <
            new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).setHours(0, 0, 0, 0)
        ) {
          shouldGenerate = true;
          nextDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        }
        break;
      case "MONTHLY":
        if (
          !lastGenerated ||
          new Date(lastGenerated).getMonth() < new Date(now).getMonth() ||
          (new Date(lastGenerated).getMonth() === new Date(now).getMonth() &&
            new Date(lastGenerated).getFullYear() < new Date(now).getFullYear())
        ) {
          shouldGenerate = true;
          nextDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        }
        break;
    }

    if (shouldGenerate && rt.endDate && new Date(nextDate) > new Date(rt.endDate)) {
      // End date reached, deactivate
      await db.recurringTransaction.update({
        where: { id: rt.id },
        data: { isActive: false },
      });
      continue;
    }

    if (shouldGenerate) {
      // Find the wallet and category
      const wallet = await db.wallet.findFirst({
        where: { id: rt.walletId, userId: user.id },
      });
      const category = await db.category.findFirst({
        where: { id: rt.categoryId, userId: user.id },
      });

      if (wallet && category) {
        // Create the transaction
        await db.transaction.create({
          data: {
            userId: user.id,
            walletId: wallet.id,
            categoryId: category.id,
            type: rt.type,
            amount: rt.amount,
            occurredAt: nextDate,
            requestId: `recur-${rt.id}-${Date.now()}`,
          },
        });

        // Update the recurring transaction
        await db.recurringTransaction.update({
          where: { id: rt.id },
          data: {
            lastGeneratedAt: nextDate,
          },
        });
      }
    }
  }
}