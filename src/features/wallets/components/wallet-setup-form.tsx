"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import type { WalletType } from "@prisma/client";

import { WalletDot } from "@/components/wallet-dot";
import { Field } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { inputClass, primaryButtonClass } from "@/components/ui/styles";
import { EMPTY_FORM_STATE } from "@/lib/form";
import { setupWalletsAction } from "../actions";
import { WALLET_META, WALLET_TYPES } from "../wallet-meta";

export function WalletSetupForm({ existingTypes }: { existingTypes: WalletType[] }) {
  const [state, formAction] = useActionState(setupWalletsAction, EMPTY_FORM_STATE);
  const available = WALLET_TYPES.filter((type) => !existingTypes.includes(type));
  const [selected, setSelected] = useState<WalletType[]>([]);

  function toggle(type: WalletType) {
    setSelected((previous) =>
      previous.includes(type) ? previous.filter((item) => item !== type) : [...previous, type],
    );
  }

  if (available.length === 0) {
    return (
      <p className="rounded-md border border-border bg-surface p-4 text-caption text-muted">
        Tes trois portefeuilles sont déjà configurés.
      </p>
    );
  }

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {state.error ? <Notice tone="danger">{state.error}</Notice> : null}

      {available.map((type) => {
        const checked = selected.includes(type);
        const error = state.fieldErrors?.[`balance-${type}`]?.[0];

        return (
          <div key={type} className="rounded-md border border-border bg-surface p-4">
            <label className="flex min-h-11 cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                name={`include-${type}`}
                checked={checked}
                onChange={() => toggle(type)}
                className="size-5 accent-primary"
              />
              <WalletDot type={type} />
              <span className="text-body font-medium">{WALLET_META[type].label}</span>
            </label>

            {checked ? (
              <div className="mt-3">
                <Field
                  id={`balance-${type}`}
                  label="Solde actuel (FCFA)"
                  hint="Un nombre entier, par exemple 125 000."
                  error={error}
                >
                  <input
                    id={`balance-${type}`}
                    name={`balance-${type}`}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9 ]*"
                    autoComplete="off"
                    className={inputClass}
                    aria-invalid={Boolean(error)}
                  />
                </Field>
              </div>
            ) : null}
          </div>
        );
      })}

      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button type="submit" disabled={pending} className={primaryButtonClass}>
      {pending ? "Enregistrement…" : "Enregistrer mes portefeuilles"}
    </button>
  );
}
