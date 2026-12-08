"use client";

import Link from "next/link";
import { useActionState } from "react";

import { Notice } from "@/components/ui/notice";
import { primaryButtonClass } from "@/components/ui/styles";
import { EMPTY_FORM_STATE } from "@/lib/form";
import { loginAction } from "../actions";
import { AuthField, AuthHeader, authInputClass } from "./auth-shell";
import { PasswordInput } from "./password-input";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, EMPTY_FORM_STATE);
  const emailError = state.fieldErrors?.email?.[0];
  const passwordError = state.fieldErrors?.password?.[0];

  return (
    <div className="flex flex-1 flex-col justify-between md:flex-none">
      <AuthHeader
        eyebrow="BON RETOUR"
        title="Connecte-toi"
        subtitle="Retrouve tes portefeuilles et tes transactions."
      />

      <form action={formAction} className="mt-auto space-y-4 pt-10 md:mt-8 md:pt-0" noValidate>
        {state.blockedMinutes !== undefined && state.error ? (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-sm border border-warning bg-surface px-3.5 py-3 md:bg-bg"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mt-0.5 h-5 w-5 shrink-0 text-warning"
            >
              <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            <div className="min-w-0">
              <p className="text-body font-semibold text-text">Connexion temporairement bloquée</p>
              <p className="mt-0.5 text-caption text-muted">{state.error}</p>
            </div>
          </div>
        ) : state.error ? (
          <Notice tone="danger">{state.error}</Notice>
        ) : null}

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

        <AuthField id="password" label="Mot de passe" error={passwordError}>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            placeholder="Ton mot de passe"
            required
            className={authInputClass(Boolean(passwordError))}
            aria-invalid={Boolean(passwordError)}
            aria-describedby={passwordError ? "password-error" : undefined}
          />
        </AuthField>

        <div className="pt-1">
          <button type="submit" className={primaryButtonClass} disabled={pending}>
            {pending ? "Connexion…" : "Se connecter"}
          </button>
        </div>

        <p className="pt-1 text-center text-caption">
          <Link
            href="/inscription"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Pas encore de compte ? Inscris-toi
          </Link>
        </p>
      </form>
    </div>
  );
}
