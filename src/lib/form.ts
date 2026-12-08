import type { ZodError } from "zod";

/** État renvoyé par toutes les Server Actions utilisées avec `useActionState`. */
export type FormState = {
  error?: string;
  blockedMinutes?: number;
  fieldErrors?: Record<string, string[]>;
};

export const EMPTY_FORM_STATE: FormState = {};

/** Aplatit une erreur Zod en `champ -> messages`, sans dépendre de l'API de Zod 4. */
export function fieldErrorsFrom(error: ZodError): Record<string, string[]> {
  const fieldErrors: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key !== "string") continue;
    fieldErrors[key] = [...(fieldErrors[key] ?? []), issue.message];
  }

  return fieldErrors;
}

/** Lit un champ de formulaire en garantissant une chaîne (jamais null). */
export function readField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}
