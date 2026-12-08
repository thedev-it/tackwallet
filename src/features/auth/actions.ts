"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";

import { signIn, signOut } from "@/lib/auth";
import { db } from "@/lib/db";
import { fieldErrorsFrom, readField, type FormState } from "@/lib/form";
import { hashPassword } from "@/lib/password";
import { checkLoginAllowed, LOGIN_MAX_FAILURES } from "@/lib/rate-limit";
import { getCurrentUser } from "@/lib/session";
import { DEFAULT_CATEGORIES } from "@/features/categories/defaults";
import { signInSchema, signUpSchema } from "./schema";

const GENERIC_CREDENTIALS_ERROR = "Email ou mot de passe incorrect.";

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "P2002"
  );
}

export async function registerAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = signUpSchema.safeParse({
    email: readField(formData, "email"),
    password: readField(formData, "password"),
  });

  if (!parsed.success) {
    return { fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  const { email, password } = parsed.data;

  const existing = await db.user.findUnique({ where: { email }, select: { id: true } });
  if (existing) {
    return { fieldErrors: { email: ["Cette adresse est déjà utilisée."] } };
  }

  const passwordHash = await hashPassword(password);

  try {
    await db.user.create({
      data: {
        email,
        passwordHash,
        // US-06 : les catégories par défaut existent dès l'inscription.
        categories: {
          create: [
            ...DEFAULT_CATEGORIES.EXPENSE.map((name) => ({ kind: "EXPENSE" as const, name })),
            ...DEFAULT_CATEGORIES.INCOME.map((name) => ({ kind: "INCOME" as const, name })),
          ],
        },
      },
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { fieldErrors: { email: ["Cette adresse est déjà utilisée."] } };
    }
    throw error;
  }

  // Le mot de passe vient d'être vérifié : on ouvre la session.
  const gate = await checkLoginAllowed(email);
  if (!gate.allowed) {
    redirect("/connexion");
  }

  try {
    await signIn("credentials", { email, password, redirect: false });
  } catch {
    redirect("/connexion");
  }

  // US-04 : juste après l'inscription, on configure les portefeuilles.
  redirect("/portefeuilles");
}

export async function loginAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = signInSchema.safeParse({
    email: readField(formData, "email"),
    password: readField(formData, "password"),
  });

  if (!parsed.success) {
    return { fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  const { email, password } = parsed.data;

  const gate = await checkLoginAllowed(email);
  if (!gate.allowed) {
    return {
      blockedMinutes: gate.minutesLeft,
      error: `Tu as fait ${LOGIN_MAX_FAILURES} essais. Réessaie dans ${gate.minutesLeft} minute${gate.minutesLeft > 1 ? "s" : ""}.`,
    };
  }

  try {
    await signIn("credentials", { email, password, redirect: false });
  } catch (error) {
    if (error instanceof AuthError) {
      return { fieldErrors: { email: [GENERIC_CREDENTIALS_ERROR] } };
    }
    throw error;
  }

  redirect("/");
}

export async function logoutAction(): Promise<void> {
  const user = await getCurrentUser();

  if (user) {
    // Incrémente la version : tous les jetons déjà émis deviennent invalides
    // côté serveur, y compris sur un autre appareil (US-03).
    await db.user.update({
      where: { id: user.id },
      data: { sessionVersion: { increment: 1 } },
    });
  }

  await signOut({ redirectTo: "/connexion" });
}
