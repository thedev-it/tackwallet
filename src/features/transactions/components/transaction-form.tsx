"use client";

import type { CategoryKind, WalletType } from "@prisma/client";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";

import { Notice } from "@/components/ui/notice";
import { inputClass, primaryButtonClass } from "@/components/ui/styles";
import { WalletDot } from "@/components/wallet-dot";
import { walletLabel } from "@/features/wallets/wallet-meta";
import { formatRelativeDateInput } from "@/lib/dates";
import { EMPTY_FORM_STATE, type FormState } from "@/lib/form";
import type { TransactionTypeValue } from "../schema";

type CategoryOption = { id: string; name: string; kind: CategoryKind };
type WalletOption = { id: string; type: WalletType; balance?: number };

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

const KEYPAD_KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "00", "0", "BACKSPACE"] as const;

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
  const [walletId, setWalletId] = useState(defaultWalletId);
  const [categoryId, setCategoryId] = useState(defaultCategoryId);
  const [amount, setAmount] = useState(defaultAmount ? String(defaultAmount) : "");
  const [occurredAt, setOccurredAt] = useState(defaultDate);
  const [editingDate, setEditingDate] = useState(false);

  const visibleCategories = categories.filter((category) => category.kind === type);
  const selectedWallet = wallets.find((wallet) => wallet.id === walletId);
  const numericAmount = Number(amount.replace(/[\s\u00A0\u202F]/g, "")) || 0;
  const exceedsBalance =
    type === "EXPENSE" &&
    selectedWallet?.balance !== undefined &&
    numericAmount > 0 &&
    numericAmount > selectedWallet.balance;
  const amountError = state.fieldErrors?.amount?.[0];

  function changeType(nextType: TransactionTypeValue) {
    setType(nextType);
    const nextCategories = categories.filter((category) => category.kind === nextType);
    if (!nextCategories.some((category) => category.id === categoryId)) {
      setCategoryId(nextCategories[0]?.id ?? "");
    }
  }

  function handleKeypadPress(key: (typeof KEYPAD_KEYS)[number]) {
    if (key === "BACKSPACE") {
      setAmount((previous) => previous.slice(0, -1));
      return;
    }

    setAmount((previous) => {
      const digits = previous.replace(/\D/g, "");
      if (digits.length >= 10) return previous;
      if (digits === "" && (key === "0" || key === "00")) return "0";
      if (digits === "0") return key === "00" ? "0" : key;
      return `${digits}${key}`;
    });
  }

  return (
    <form
      action={formAction}
      className="space-y-5 md:rounded-md md:border md:border-border md:bg-surface md:p-6"
      noValidate
    >
      {transactionId ? <input type="hidden" name="transactionId" value={transactionId} /> : null}
      {requestId ? <input type="hidden" name="requestId" value={requestId} /> : null}

      {state.error ? <Notice tone="danger">{state.error}</Notice> : null}

      <fieldset>
        <legend className="sr-only">Type</legend>
        <div className="grid grid-cols-2 gap-1 rounded-sm border border-border bg-surface p-1 md:bg-bg">
          {(
            [
              { value: "EXPENSE", label: "Dépense" },
              { value: "INCOME", label: "Revenu" },
            ] as const
          ).map((option) => (
            <label
              key={option.value}
              className={`flex min-h-10 cursor-pointer items-center justify-center rounded-[10px] text-body transition-colors duration-150 ${
                type === option.value
                  ? "bg-primary font-semibold text-on-primary"
                  : "font-medium text-muted hover:text-text"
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

      <div>
        <label htmlFor="amount" className="sr-only">
          Montant (FCFA)
        </label>
        <div
          className={`flex items-baseline justify-end gap-2 border-b pb-2.5 transition-colors duration-150 ${
            amountError ? "border-danger" : "border-border focus-within:border-primary"
          }`}
        >
          <input
            id="amount"
            name="amount"
            type="text"
            inputMode="numeric"
            pattern="[0-9 ]*"
            autoComplete="off"
            autoFocus={!transactionId}
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="0"
            className="w-full bg-transparent text-right text-[34px] leading-none font-bold tabular-nums text-text placeholder:text-text focus:outline-none"
            aria-invalid={Boolean(amountError)}
            aria-describedby={amountError ? "amount-error" : undefined}
          />
          <span className="shrink-0 text-body font-medium text-muted">FCFA</span>
        </div>

        {amountError ? (
          <p
            id="amount-error"
            role="alert"
            className="mt-2 flex items-center justify-center gap-1.5 text-caption text-danger md:justify-start"
          >
            <span aria-hidden="true" className="font-bold">
              !
            </span>
            <span>{amountError}</span>
          </p>
        ) : null}
      </div>

      {exceedsBalance ? (
        <div
          role="status"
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
            <p className="text-body font-semibold text-text">Montant supérieur au solde</p>
            <p className="mt-0.5 text-caption text-muted">
              Ce montant dépasse le solde de ce portefeuille. Tu peux quand même continuer.
            </p>
          </div>
        </div>
      ) : null}

      <fieldset className="space-y-2">
        <legend className="text-caption font-medium text-muted">Portefeuille</legend>
        <div className="flex flex-wrap gap-2">
          {wallets.map((wallet) => {
            const active = walletId === wallet.id;

            return (
              <label
                key={wallet.id}
                className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-caption font-medium transition-colors duration-150 ${
                  active
                    ? "border-primary bg-surface text-text md:bg-bg"
                    : "border-border bg-surface text-muted hover:text-text md:bg-bg"
                }`}
              >
                <input
                  type="radio"
                  name="walletId"
                  value={wallet.id}
                  checked={active}
                  onChange={() => setWalletId(wallet.id)}
                  className="sr-only"
                />
                <WalletDot type={wallet.type} />
                <span>{walletLabel(wallet.type)}</span>
                {active ? (
                  <span aria-hidden="true" className="text-primary">
                    ✓
                  </span>
                ) : null}
              </label>
            );
          })}
        </div>
        {state.fieldErrors?.walletId?.[0] ? (
          <p className="text-caption text-danger">{state.fieldErrors.walletId[0]}</p>
        ) : null}
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="text-caption font-medium text-muted">Catégorie</legend>
        <div className="flex flex-wrap gap-2">
          {visibleCategories.map((category) => {
            const active = categoryId === category.id;

            return (
              <label
                key={category.id}
                className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-caption font-medium transition-colors duration-150 ${
                  active
                    ? "border-primary bg-surface text-text md:bg-bg"
                    : "border-border bg-surface text-muted hover:text-text md:bg-bg"
                }`}
              >
                <input
                  type="radio"
                  name="categoryId"
                  value={category.id}
                  checked={active}
                  onChange={() => setCategoryId(category.id)}
                  className="sr-only"
                />
                {active ? (
                  <span aria-hidden="true" className="text-primary">
                    ✓
                  </span>
                ) : null}
                <span>{category.name}</span>
              </label>
            );
          })}
        </div>
        {state.fieldErrors?.categoryId?.[0] ? (
          <p className="text-caption text-danger">{state.fieldErrors.categoryId[0]}</p>
        ) : null}
      </fieldset>

      <div className="rounded-md border border-border bg-surface px-4 py-3 md:bg-bg">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-5 shrink-0 text-muted"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <div>
              <p className="text-caption text-muted">Date</p>
              <p className="text-body font-semibold text-text">
                {formatRelativeDateInput(occurredAt)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setEditingDate((current) => !current)}
            className="min-h-10 px-2 text-caption font-medium text-primary underline-offset-4 hover:underline"
          >
            {editingDate ? "Fermer" : "Modifier"}
          </button>
        </div>

        {editingDate ? (
          <div className="mt-3">
            <label htmlFor="occurredAt" className="sr-only">
              Date
            </label>
            <input
              id="occurredAt"
              name="occurredAt"
              type="date"
              value={occurredAt}
              onChange={(event) => setOccurredAt(event.target.value)}
              className={inputClass}
              aria-invalid={Boolean(state.fieldErrors?.occurredAt)}
            />
          </div>
        ) : (
          <input type="hidden" name="occurredAt" value={occurredAt} />
        )}

        {state.fieldErrors?.occurredAt?.[0] ? (
          <p className="mt-2 text-caption text-danger">{state.fieldErrors.occurredAt[0]}</p>
        ) : null}
      </div>

      <div className="space-y-3 rounded-md border border-border bg-surface p-3 md:hidden">
        <div className="grid grid-cols-3 gap-1.5">
          {KEYPAD_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handleKeypadPress(key)}
              aria-label={key === "BACKSPACE" ? "Effacer" : key}
              className="flex min-h-11 items-center justify-center rounded-sm text-heading font-medium text-text transition-colors duration-150 hover:bg-bg active:bg-bg"
            >
              {key === "BACKSPACE" ? (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-5"
                >
                  <path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" />
                  <line x1="18" y1="9" x2="12" y2="15" />
                  <line x1="12" y1="9" x2="18" y2="15" />
                </svg>
              ) : (
                key
              )}
            </button>
          ))}
        </div>

        <SubmitButton label={submitLabel} />
      </div>

      <div className="hidden md:block">
        <SubmitButton label={submitLabel} />
      </div>
    </form>
  );
}

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();

  return (
    <button type="submit" disabled={pending} className={primaryButtonClass}>
      {pending ? "Enregistrement…" : label}
    </button>
  );
}
