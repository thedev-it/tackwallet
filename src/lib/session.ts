import { cache } from "react";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export type SessionUser = {
  id: string;
  email: string;
  theme: string;
};

/**
 * Vérifie la session côté serveur ET côté base : le `sessionVersion` du jeton doit
 * correspondre à celui de l'utilisateur. Une déconnexion incrémente la valeur, ce
 * qui rend inopérants les anciens jetons (US-03).
 */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const session = await auth();
  const userId = session?.user?.id;
  const sessionVersion = session?.user?.sessionVersion;

  if (!userId || typeof sessionVersion !== "number") return null;

  const user = await db.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, theme: true, sessionVersion: true },
  });

  if (!user || user.sessionVersion !== sessionVersion) return null;

  return { id: user.id, email: user.email, theme: user.theme };
});

/** Utilisateur courant ou redirection vers la connexion. */
export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/connexion");
  return user;
}
