"use client";

import Link from "next/link";
import { useActionState } from "react";

import { Notice } from "@/components/ui/notice";
import { primaryButtonClass } from "@/components/ui/styles";
import { EMPTY_FORM_STATE } from "@/lib/form";
import { registerAction } from "../actions";
import { AuthField, AuthHeader, authInputClass } from "./auth-shell";
import { PasswordInput } from "./password-input";

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerAction, EMPTY_FORM_STATE);
  const emailError = state.fieldErrors?.email?.[0];
  const passwordError = state.fieldErrors?.password?.[0];

  return (
    <div className="flex flex-1 flex-col justify-between md:flex-none">
      <AuthHeader
        eyebrow="BIENVENUE"
        title="Crée ton compte"
        subtitle="Commence à suivre ton argent simplement."
      />

      <form action={formAction} className="mt-auto space-y-4 pt-10 md:mt-8 md:pt-0" noValidate>
        {state.error ? <Notice tone="danger">{state.error}</Notice> : null}

        <AuthField id="email" label="Adresse email" error={emailError}>
          <input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            placeholder="rodrigue@exemple.com"
            required
            className={authInputClass(Boolean(emailError))}
            aria-invalid={Boolean(emailError)}
            aria-describedby={emailError ? "email-error" : undefined}
          />
        </AuthField>

        <AuthField
          id="password"
          label="Mot de passe"
          hint="8 caractères minimum"
          error={passwordError}
        >
          <PasswordInput
            id="password"
            name="password"
            autoComplete="new-password"
            placeholder="Ton mot de passe"
            minLength={8}
            required
            className={authInputClass(Boolean(passwordError))}
            aria-invalid={Boolean(passwordError)}
            aria-describedby={passwordError ? "password-error" : undefined}
          />
        </AuthField>

        <div className="pt-1">
          <button type="submit" className={primaryButtonClass} disabled={pending}>
            {pending ? "Création…" : "Créer mon compte"}
          </button>
        </div>

        <p className="pt-1 text-center text-caption">
          <Link
            href="/connexion"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Tu as déjà un compte ? Connecte-toi
          </Link>
        </p>
      </form>
    </div>
  );
}
