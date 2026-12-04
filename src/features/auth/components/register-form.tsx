"use client";

import Link from "next/link";
import { useActionState } from "react";

import { EMPTY_FORM_STATE } from "@/lib/form";
import { Field } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { inputClass, primaryButtonClass } from "@/components/ui/styles";
import { registerAction } from "../actions";

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerAction, EMPTY_FORM_STATE);

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <div>
        <h1 className="text-title">Créer ton compte</h1>
        <p className="mt-1 text-caption text-muted">
          Un email, un mot de passe, et tes portefeuilles t&apos;attendent.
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

      <Field
        id="password"
        label="Mot de passe"
        hint="8 caractères minimum."
        error={state.fieldErrors?.password?.[0]}
      >
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          className={inputClass}
          aria-invalid={Boolean(state.fieldErrors?.password)}
        />
      </Field>

      <button type="submit" className={primaryButtonClass} disabled={pending}>
        {pending ? "Création…" : "Créer mon compte"}
      </button>

      <p className="text-center text-caption text-muted">
        Déjà inscrit ?{" "}
        <Link href="/connexion" className="font-medium text-primary underline-offset-4 hover:underline">
          Se connecter
        </Link>
      </p>
    </form>
  );
}
