import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { getUserWallets } from "@/features/wallets/queries";
import { ensureDefaultCategories } from "@/features/categories/queries";
import { setupRecurringTransactionAction } from "@/features/transactions/actions";
import { useFormState } from "@/lib/form";
import { z } from "zod";
import Link from "next/link";

export const metadata: Metadata = { title: "Nouvelle récurrente" };

type RecurringSearchParams = Promise<{ ok?: string }>;

const RECURRENCE_FREQUENCIES = ["DAILY", "WEEKLY", "MONTHLY"];

const RecurrenceFrequencySchema = z.enum(RECURRENCE_FREQUENCIES);

const amountSchema = z
  .string()
  .trim()
  .refine((value) => value.length > 0, "Indique un montant.")
  .refine((value) => /^\d+$/.test(value), "Le montant doit être un nombre entier de FCFA.")
  .refine((value) => Number.isInteger(Number(value)) && Number(value) > 0, "Le montant doit être supérieur à 0.")
  .transform((value) => Number(value));

export default async function RecurringTransactionPage({ searchParams }: { searchParams: RecurringSearchParams }) {
  const user = await requireUser();
  const params = await searchParams;

  const wallets = await getUserWallets(user.id);
  if (wallets.length === 0) redirect("/portefeuilles");

  await ensureDefaultCategories(user.id);

  const [formState, mutate] = useFormState(setupRecurringTransactionAction);

  const [type, setType] = useState<"EXPENSE" | "INCOME">("EXPENSE");
  const [amount, setAmount] = useState<string>("");
  const [walletId, setWalletId] = useState<string>("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [frequency, setFrequency] = useState<"DAILY" | "WEEKLY" | "MONTHLY">("MONTHLY");
  const [startDate, setStartDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [endDate, setEndDate] = useState<string>("");

  const walletsOptions = wallets.map((w) => ({
    label: walletLabel(w.type),
    value: w.id,
  }));

  const categoriesOptions = [
    { label: "Revenu", value: "income" as const },
    { label: "Dépense", value: "expense" as const },
  ];

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-title">Nouvelle transaction récurrente</h1>
        <Link href="/transactions" className="text-caption text-muted underline-offset-4 hover:underline">
          Annuler
        </Link>
      </header>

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

      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          mutate();
        }}
      >
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-caption text-muted mb-1">Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target as React.SelectElement)}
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

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-caption text-muted mb-1">Portefeuille</label>
            <select
              value={walletId}
              onChange={(e) => setWalletId(e.target.value)}
              className="inputClass"
            >
              <option value="">Sélectionner un portefeuille</option>
              {walletsOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-caption text-muted mb-1">Catégorie</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="inputClass"
            >
              <option value="">Sélectionner une catégorie</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="text-caption text-muted mb-1">Fréquence</label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target as React.SelectElement)}
              className="inputClass"
            >
              {RECURRENCE_FREQUENCIES.map((f) => (
                <option key={f} value={f}>
                  {f === "DAILY" ? "Quotidien" : f === "WEEKLY" ? "Hebdomadaire" : "Mensuelle"}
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

        <div>
          <label className="text-caption text-muted mb-1">Identifiant de requête</label>
          <input
            type="text"
            placeholder="REF-20240101"
            className="inputClass"
          />
          <p className="text-caption text-muted mt-1">
            Laissez vide pour en générer un automatiquement
          </p>
        </div>

        <button
          type="submit"
          disabled={formState?.pending}
          className={`${primaryButtonClass} mt-4`}
        >
          {formState?.pending ? "Génération en cours…" : "Enregistrer la récurrente"}
        </button>
      </form>

      {params.ok === "ajoute" ? (
        <div className="mt-4 text-center">
          <p className="text-caption text-success">Transaction récurrente enregistrée.</p>
        </div>
      ) : null}
    </div>
  );
}