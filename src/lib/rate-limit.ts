import { db } from "@/lib/db";

export const LOGIN_MAX_FAILURES = 5;
export const LOGIN_WINDOW_MS = 15 * 60 * 1000;
export const LOGIN_BLOCK_MS = 15 * 60 * 1000;

export type LoginGate = { allowed: true } | { allowed: false; minutesLeft: number };

/** À appeler avant toute vérification du mot de passe. */
export async function checkLoginAllowed(email: string): Promise<LoginGate> {
  const attempt = await db.loginAttempt.findUnique({ where: { email } });
  const now = Date.now();

  if (attempt?.blockedUntil && attempt.blockedUntil.getTime() > now) {
    return {
      allowed: false,
      minutesLeft: Math.max(1, Math.ceil((attempt.blockedUntil.getTime() - now) / 60000)),
    };
  }

  return { allowed: true };
}

/** Enregistre un échec ; bloque l'email au 5e échec de la fenêtre de 15 minutes. */
export async function recordLoginFailure(email: string): Promise<void> {
  const now = new Date();

  await db.$transaction(async (tx) => {
    const attempt = await tx.loginAttempt.findUnique({ where: { email } });

    if (!attempt) {
      await tx.loginAttempt.create({ data: { email, failures: 1, windowStart: now } });
      return;
    }

    const windowExpired = now.getTime() - attempt.windowStart.getTime() > LOGIN_WINDOW_MS;
    const failures = windowExpired ? 1 : attempt.failures + 1;

    await tx.loginAttempt.update({
      where: { email },
      data: {
        failures,
        windowStart: windowExpired ? now : attempt.windowStart,
        blockedUntil:
          failures >= LOGIN_MAX_FAILURES ? new Date(now.getTime() + LOGIN_BLOCK_MS) : null,
      },
    });
  });
}

export async function clearLoginFailures(email: string): Promise<void> {
  await db.loginAttempt.deleteMany({ where: { email } });
}
