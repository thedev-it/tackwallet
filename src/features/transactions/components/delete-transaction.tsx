"use client";

import { useState } from "react";

import { dangerButtonClass, secondaryButtonClass } from "@/components/ui/styles";
import { deleteTransactionAction } from "../actions";

export function DeleteTransaction({ transactionId }: { transactionId: string }) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button type="button" onClick={() => setConfirming(true)} className={dangerButtonClass}>
        Supprimer cette transaction
      </button>
    );
  }

  return (
    <form action={deleteTransactionAction} className="space-y-2">
      <input type="hidden" name="transactionId" value={transactionId} />
      <p className="text-caption text-muted">
        Supprimer cette transaction ? Le solde du portefeuille sera recalculé.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <button type="button" onClick={() => setConfirming(false)} className={secondaryButtonClass}>
          Annuler
        </button>
        <button type="submit" className={dangerButtonClass}>
          Supprimer
        </button>
      </div>
    </form>
  );
}
