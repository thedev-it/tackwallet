"use client";

import type { WalletType } from "@prisma/client";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";

import { Notice } from "@/components/ui/notice";
import { primaryButtonClass } from "@/components/ui/styles";
import { WalletDot } from "@/components/wallet-dot";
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

  const gridClass =
    available.length > 1
      ? "grid grid-cols-1 items-start gap-3 md:grid-cols-3 md:gap-4"
      : "grid grid-cols-1 gap-3";

  return (
    <form action={formAction} className="space-y-6" noValidate>
      {state.error ? <Notice tone="danger">{state.error}</Notice> : null}

      <div className={gridClass}>
        {available.map((type) => {
          const checked = selected.includes(type);
          const error = state.fieldErrors?.[`balance-${type}`]?.[0];
          const inputId = `balance-${type}`;

          return (
            <div key={type} className="rounded-md border border-border bg-surface p-4">
              <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3">
                <span className="flex items-center gap-2.5">
                  <WalletDot type={type} />
                  <span className="text-body font-semibold text-text">
                    {WALLET_META[type].label}
                  </span>
                </span>

                <input
                  type="checkbox"
                  name={`include-${type}`}
                  checked={checked}
                  onChange={() => toggle(type)}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`flex size-5 shrink-0 items-center justify-center rounded-[6px] border transition-colors duration-150 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary ${
                    checked
                      ? "border-primary bg-primary text-on-primary"
                      : "border-border bg-bg text-transparent"
                  }`}
                >
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-3.5"
                  >
                    <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
                  </svg>
                </span>
              </label>

              {checked ? (
                <div className="mt-3">
                  <label htmlFor={inputId} className="mb-1.5 block text-caption font-medium text-muted">
                    Solde initial
                  </label>
                  <div className="relative">
                    <input
                      id={inputId}
                      name={inputId}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9 ]*"
                      autoComplete="off"
                      placeholder="0"
                      className={`min-h-11 w-full rounded-sm border bg-bg px-3.5 pr-16 text-body font-medium tabular-nums text-text placeholder:text-muted transition-colors duration-150 ${
                        error
                          ? "border-danger focus:border-danger"
                          : "border-border focus:border-primary"
                      }`}
                      aria-invalid={Boolean(error)}
                      aria-describedby={error ? `${inputId}-error` : undefined}
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-caption font-medium text-muted"
                    >
                      FCFA
                    </span>
                  </div>
                  {error ? (
                    <p
                      id={`${inputId}-error`}
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-caption text-danger"
                    >
                      <span aria-hidden="true" className="font-bold">
                        !
                      </span>
                      <span>{error}</span>
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      <div className="md:mx-auto md:max-w-sm">
        <SubmitButton />
      </div>
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button type="submit" disabled={pending} className={primaryButtonClass}>
      {pending ? "Enregistrement…" : "Continuer"}
    </button>
  );
}
