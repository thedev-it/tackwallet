"use client";

import Link from "next/link";
import { useActionState } from "react";

import { EMPTY_FORM_STATE } from "@/lib/form";
import { Field } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { primaryButtonClass, inputClass } from "@/components/ui/styles";
import { loginAction } from "../actions";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, EMPTY_FORM_STATE);

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <div>
        <h1 className="text-title">Content de te revoir</h1>
        <p className="mt-1 text-caption text-muted">
          Connecte-toi pour retrouver tes portefeuilles.
        </p>
      </div>

      {state.error ? <Notice tone="danger">{state.error}</Notice> : null}

      <Field id="email" label="Email" error={state.fieldErrors?.email?.[0]}>
        <input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          required
          className={inputClass}
          aria-invalid={Boolean(state.fieldErrors?.email)}
        />
      </Field>

      <Field id="password" label="Mot de passe" error={state.fieldErrors?.password?.[0]}>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={inputClass}
          aria-invalid={Boolean(state.fieldErrors?.password)}
        />
      </Field>

      <button type="submit" className={primaryButtonClass} disabled={pending}>
        {pending ? "Connexion…" : "Se connecter"}
      </button>

      <p className="text-center text-caption text-muted">
        Pas encore de compte ?{" "}
        <Link href="/inscription" className="font-medium text-primary underline-offset-4 hover:underline">
          Créer un compte
        </Link>
      </p>
    </form>
  );
}
