"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";

import type { CategoryKind, WalletType } from "@prisma/client";

import { Field } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { inputClass, selectClass } from "@/components/ui/styles";
import { EMPTY_FORM_STATE, type FormState } from "@/lib/form";
import { walletLabel } from "@/features/wallets/wallet-meta";
import type { TransactionTypeValue } from "../schema";

type CategoryOption = { id: string; name: string; kind: CategoryKind };
type WalletOption = { id: string; type: WalletType };

type TransactionFormProps = {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  wallets: WalletOption[];
  categories: CategoryOption[];
  defaultType: TransactionTypeValue;
  defaultWalletId: string;
  defaultCategoryId: string;
  defaultDate: string;
  defaultAmount?: number;
  /** Clé d'idempotence générée côté serveur : stable malgré un double appui. */
  requestId?: string;
  transactionId?: string;
  submitLabel: string;
};

export function TransactionForm({
  action,
  wallets,
  categories,
  defaultType,
  defaultWalletId,
  defaultCategoryId,
  defaultDate,
  defaultAmount,
  requestId,
  transactionId,
  submitLabel,
}: TransactionFormProps) {
  const [state, formAction] = useActionState(action, EMPTY_FORM_STATE);
  const [type, setType] = useState<TransactionTypeValue>(defaultType);
  const [categoryId, setCategoryId] = useState(defaultCategoryId);

  const visibleCategories = categories.filter((category) => category.kind === type);

  function changeType(nextType: TransactionTypeValue) {
    setType(nextType);
    const nextCategories = categories.filter((category) => category.kind === nextType);
    if (!nextCategories.some((category) => category.id === categoryId)) {
      setCategoryId(nextCategories[0]?.id ?? "");
    }
  }

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {transactionId ? <input type="hidden" name="transactionId" value={transactionId} /> : null}
      {requestId ? <input type="hidden" name="requestId" value={requestId} /> : null}

      {state.error ? <Notice tone="danger">{state.error}</Notice> : null}

      <fieldset>
        <legend className="mb-1 block text-caption font-medium text-muted">Type</legend>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              { value: "EXPENSE", label: "Dépense" },
              { value: "INCOME", label: "Revenu" },
            ] as const
          ).map((option) => (
            <label
              key={option.value}
              className={`flex min-h-11 cursor-pointer items-center justify-center rounded-full border text-body font-medium ${
                type === option.value
                  ? "border-primary bg-primary text-on-primary"
                  : "border-border bg-surface text-text"
              }`}
            >
              <input
                type="radio"
                name="type"
                value={option.value}
                checked={type === option.value}
                onChange={() => changeType(option.value)}
                className="sr-only"
              />
              {option.label}
            </label>
          ))}
        </div>
        {state.fieldErrors?.type?.[0] ? (
          <p className="mt-1 text-caption text-danger">{state.fieldErrors.type[0]}</p>
        ) : null}
      </fieldset>

      <Field id="amount" label="Montant (FCFA)" error={state.fieldErrors?.amount?.[0]}>
        <input
          id="amount"
          name="amount"
          type="text"
          inputMode="numeric"
          pattern="[0-9 ]*"
          autoComplete="off"
          autoFocus={!transactionId}
          defaultValue={defaultAmount}
          placeholder="0"
          className={`${inputClass} text-title tabular-nums`}
          aria-invalid={Boolean(state.fieldErrors?.amount)}
        />
      </Field>

      <Field id="walletId" label="Portefeuille" error={state.fieldErrors?.walletId?.[0]}>
        <select
          id="walletId"
          name="walletId"
          defaultValue={defaultWalletId}
          className={selectClass}
          aria-invalid={Boolean(state.fieldErrors?.walletId)}
        >
          {wallets.map((wallet) => (
            <option key={wallet.id} value={wallet.id}>
              {walletLabel(wallet.type)}
            </option>
          ))}
        </select>
      </Field>

      <Field id="categoryId" label="Catégorie" error={state.fieldErrors?.categoryId?.[0]}>
        <select
          id="categoryId"
          name="categoryId"
          value={categoryId}
          onChange={(event) => setCategoryId(event.target.value)}
          className={selectClass}
          aria-invalid={Boolean(state.fieldErrors?.categoryId)}
        >
          {visibleCategories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </Field>

      <Field id="occurredAt" label="Date" error={state.fieldErrors?.occurredAt?.[0]}>
        <input
          id="occurredAt"
          name="occurredAt"
          type="date"
          defaultValue={defaultDate}
          className={inputClass}
          aria-invalid={Boolean(state.fieldErrors?.occurredAt)}
        />
      </Field>

      <SubmitButton label={submitLabel} />
    </form>
  );
}

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="flex min-h-12 w-full items-center justify-center rounded-full bg-primary px-5 text-heading font-semibold text-on-primary transition-colors duration-200 ease-out disabled:opacity-60"
    >
      {pending ? "Enregistrement…" : label}
    </button>
  );
}
