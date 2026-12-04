import type { CategoryKind } from "@prisma/client";

import { db } from "@/lib/db";
import { DEFAULT_CATEGORIES } from "./defaults";

export type CategoryOption = {
  id: string;
  name: string;
  kind: CategoryKind;
};

export async function getUserCategories(userId: string): Promise<CategoryOption[]> {
  return db.category.findMany({
    where: { userId },
    select: { id: true, name: true, kind: true },
    orderBy: [{ kind: "asc" }, { name: "asc" }],
  });
}

/** Idempotent : crée les catégories par défaut manquantes (US-06). */
export async function ensureDefaultCategories(userId: string): Promise<void> {
  const data = (Object.keys(DEFAULT_CATEGORIES) as CategoryKind[]).flatMap((kind) =>
    DEFAULT_CATEGORIES[kind].map((name) => ({ userId, kind, name })),
  );

  await db.category.createMany({ data, skipDuplicates: true });
}
