import { z } from "zod";

import { parseDateOnly } from "@/lib/dates";

export const TRANSACTION_TYPES = ["EXPENSE", "INCOME"] as const;
export type TransactionTypeValue = (typeof TRANSACTION_TYPES)[number];

/**
 * Montant saisi au clavier numérique : entier strictement positif, sans décimale.
 * Les espaces (y compris insécables) sont retirés avant contrôle.
 */
export const amountInputSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s\u00A0\u202F]/g, ""))
  .refine((value) => value.length > 0, "Indique un montant.")
  .refine((value) => /^\d+$/.test(value), "Le montant doit être un nombre entier de FCFA.")
  .transform((value) => Number(value))
  .refine((value) => Number.isSafeInteger(value), "Ce montant est trop élevé.")
  .refine((value) => value > 0, "Le montant doit être supérieur à 0.");

/** Solde initial : entier ≥ 0 (US-04). */
export const initialBalanceSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s\u00A0\u202F]/g, ""))
  .refine((value) => value.length > 0, "Indique un solde initial (0 si le compte est vide).")
  .refine((value) => /^\d+$/.test(value), "Le solde initial doit être un nombre entier de FCFA.")
  .transform((value) => Number(value))
  .refine((value) => Number.isSafeInteger(value), "Ce montant est trop élevé.");

export const dateOnlySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Choisis une date.")
  .refine((value) => !Number.isNaN(parseDateOnly(value).getTime()), "Choisis une date valide.");

export const transactionInputSchema = z.object({
  type: z.enum(TRANSACTION_TYPES, "Choisis dépense ou revenu."),
  amount: amountInputSchema,
  walletId: z.string().min(1, "Choisis un portefeuille."),
  categoryId: z.string().min(1, "Choisis une catégorie."),
  occurredAt: dateOnlySchema,
  requestId: z.string().min(8, "Requête invalide.").max(64, "Requête invalide."),
});

export type TransactionInput = z.infer<typeof transactionInputSchema>;
