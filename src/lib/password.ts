import { hash, verify } from "@node-rs/argon2";

const memoryCost = 19456;
const timeCost = 2;
const parallelism = 1;

export function hashPassword(password: string): Promise<string> {
  return hash(password, { memoryCost, timeCost, parallelism, algorithm: 2 } as const);
}

/** Retourne `false` plutôt que de laisser fuiter une erreur sur un hachage invalide. */
export async function verifyPassword(passwordHash: string, password: string): Promise<boolean> {
  try {
    return await verify(passwordHash, password, { memoryCost, timeCost, parallelism, algorithm: 2 } as const);
  } catch {
    return false;
  }
}
