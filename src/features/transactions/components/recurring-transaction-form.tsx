"use client";

import { useState } from "react";

import { formatFcfa } from "@/lib/money";
import { walletLabel } from "@/features/wallets/wallet-meta";
import { recurrenceFrequencyLabel } from "./recurrence-frequency-label";

import { setupRecurringTransactionAction } from "../actions";
import { useFormState } from "@/lib/form";
import { primaryButtonClass } from "@/components/ui/styles";

type RecurrenceFrequency = "DAILY" | "WEEKLY" | "MONTHLY";

const RECURRENCE_FREQUENCIES: RecurrenceFrequency[] = ["DAILY", "WEEKLY", "MONTHLY"];

const recurrenceLabels: Record<RecurrenceFrequency, string> = {
  DAILY: "Quotidien",
  WEEKLY: "Hebdomadaire",
  MONTHLY: "Mensuelle",
};

const RecurringTransactionForm = () => {
  const [formState, mutate] = useFormState(setupRecurringTransactionAction);

  const [type, setType] = useState<"EXPENSE" | "INCOME">("EXPENSE");
  const [amount, setAmount] = useState<string>("");
  const [walletId, setWalletId] = useState<string>("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [frequency, setFrequency] = useState<RecurrenceFrequency>("MONTHLY");
  const [startDate, setStartDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [endDate, setEndDate] = useState<string>("");

  return (
    <div className="space-y-4">
      <h2 className="text-heading text-caption">Nouvelle transaction récurrente</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label className="text-caption text-muted mb-1">Type</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as "EXPENSE" | "INCOME")}
            className="inputClass"
          >
            <option value="EXPENSE">Dépense</option>
            <option value="INCOME">Revenu</option>
          </select>
        </div>

        <div>
          <label className="text-caption text-muted mb-1">Montant</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="inputClass"
            placeholder="0"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label className="text-caption text-muted mb-1">Portefeuille</label>
          <select
            value={walletId}
            onChange={(e) => setWalletId(e.target.value)}
            className="inputClass"
          >
            <option value="">Sélectionner</option>
            {/* Wallets will be populated by the server */}
          </select>
        </div>

        <div>
          <label className="text-caption text-muted mb-1">Catégorie</label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="inputClass"
          >
            <option value="">Sélectionner</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label className="text-caption text-muted mb-1">Fréquence</label>
          <select
            value={frequency}
            onChange={(e) => setFrequency(e.target.value as RecurrenceFrequency)}
            className="inputClass"
          >
            {RECURRENCE_FREQUENCIES.map((f) => (
              <option key={f} value={f}>
                {recurrenceLabels[f]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-caption text-muted mb-1">Date de début</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="inputClass"
          />
        </div>

        <div>
          <label className="text-caption text-muted mb-1">Date de fin (optionnel)</label>
          <input
            type="date"
            value={endDate || ""}
            onChange={(e) => setEndDate(e.target.value || "")}
            className="inputClass"
          />
        </div>
      </div>

      {formState?.error && (
        <div className="mt-3 p-3 rounded-md border border-border bg-error">
          {formState.error}
        </div>
      )}

      {formState?.fieldErrors && Object.keys(formState.fieldErrors).length > 0 && (
        <div className="mt-3 p-3 rounded-md border border-border bg-surface">
          {Object.values(formState.fieldErrors).map((err) => (
            <p key={err[0]} className="text-caption text-danger">{err[0]}</p>
          ))}
        </div>
      )}

      <button
        type="submit"
        disabled={formState?.pending}
        className={`${primaryButtonClass} mt-4`}
        onClick={() => mutate()}
      >
        {formState?.pending ? "Génération en cours…" : "Enregistrer la récurrente"}
      </button>
    </div>
  );
};

export default RecurringTransactionForm;