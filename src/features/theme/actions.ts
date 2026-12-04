"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

import { db } from "@/lib/db";
import { readField } from "@/lib/form";
import { getCurrentUser } from "@/lib/session";
import { THEME_COOKIE, isTheme } from "./theme";

export async function setThemeAction(formData: FormData): Promise<void> {
  const value = readField(formData, "theme");
  if (!isTheme(value)) return;

  // Cookie lisible par le serveur : le bon thème est rendu dès le premier pixel,
  // sans clignotement ni script de pré-chargement.
  const store = await cookies();
  store.set(THEME_COOKIE, value, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  const user = await getCurrentUser();
  if (user && user.theme !== value) {
    await db.user.update({ where: { id: user.id }, data: { theme: value } });
  }

  revalidatePath("/", "layout");
}
