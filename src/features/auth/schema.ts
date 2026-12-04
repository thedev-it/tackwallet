import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Cette adresse email n'est pas valide."));

export const signUpSchema = z.object({
  email: emailSchema,
  password: z.string().min(8, "8 caractères minimum."),
});

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Indique ton mot de passe."),
});
