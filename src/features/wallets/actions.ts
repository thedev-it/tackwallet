"use server";

import type { WalletType } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { db } from "@/lib/db";
import { readField, type FormState } from "@/lib/form";
import { getCurrentUser } from "@/lib/session";
import { ensureDefaultCategories } from "@/features/categories/queries";
import { initialBalanceSchema } from "@/features/transactions/schema";
import { WALLET_META, WALLET_TYPES } from "./wallet-meta";

function isWalletType(value: string): value is WalletType {
  return (WALLET_TYPES as readonly string[]).includes(value);
}

export async function setupWalletsAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/connexion");

  const selected = WALLET_TYPES.filter((type) => formData.get(`include-${type}`) === "on");

  if (selected.length === 0) {
    return { error: "Choisis au moins un portefeuille pour continuer." };
  }

  const wallets: { type: WalletType; initialBalance: number }[] = [];
  const fieldErrors: Record<string, string[]> = {};

  for (const type of selected) {
    if (!isWalletType(type)) continue;

    const parsed = initialBalanceSchema.safeParse(readField(formData, `balance-${type}`));
    if (!parsed.success) {
      fieldErrors[`balance-${type}`] = [parsed.error.issues[0]?.message ?? "Montant invalide."];
      continue;
    }

    wallets.push({ type, initialBalance: parsed.data });
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  await db.$transaction(async (tx) => {
    // `skipDuplicates` + unique(userId, type) : jamais deux portefeuilles du même type.
    await tx.wallet.createMany({
      data: wallets.map((wallet) => ({
        userId: user.id,
        type: wallet.type,
        initialBalance: wallet.initialBalance,
      })),
      skipDuplicates: true,
    });
  });

  await ensureDefaultCategories(user.id);

  revalidatePath("/");
  revalidatePath("/portefeuilles");

  const confirmed = wallets.map((wallet) => WALLET_META[wallet.type].label).join(", ");
  redirect(`/?ok=portefeuilles&libelle=${encodeURIComponent(confirmed)}`);
}
