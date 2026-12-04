import type { CategoryKind } from "@prisma/client";

/** US-06 : catégories identiques pour tous les utilisateurs dès l'inscription. */
export const DEFAULT_CATEGORIES: Record<CategoryKind, readonly string[]> = {
  EXPENSE: [
    "Alimentation",
    "Transport",
    "Logement",
    "Communication",
    "Santé",
    "Éducation",
    "Loisirs",
    "Famille et entraide",
    "Autres dépenses",
  ],
  INCOME: ["Salaire", "Autres revenus"],
} as const;

export const CATEGORY_KIND_LABEL: Record<CategoryKind, string> = {
  EXPENSE: "Dépense",
  INCOME: "Revenu",
};
