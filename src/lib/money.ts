/**
 * Montants en entiers FCFA, sans décimale.
 * Affichage : « 125 000 FCFA » avec une espace insécable comme séparateur de milliers.
 */

const THOUSANDS_SEPARATOR = "\u00A0"; // espace insécable
const MINUS = "\u2212"; // signe moins typographique
const PLUS = "+";

export function formatAmount(amount: number): string {
  const grouped = Math.abs(Math.trunc(amount))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, THOUSANDS_SEPARATOR);

  return amount < 0 ? `${MINUS}${grouped}` : grouped;
}

export function formatFcfa(amount: number): string {
  return `${formatAmount(amount)}${THOUSANDS_SEPARATOR}FCFA`;
}

export type AmountDirection = "EXPENSE" | "INCOME";

/** Montant signé pour la liste des transactions : « − » dépense, « + » revenu. */
export function formatSignedFcfa(amount: number, direction: AmountDirection): string {
  const sign = direction === "EXPENSE" ? MINUS : PLUS;
  return `${sign} ${formatAmount(Math.abs(amount))}${THOUSANDS_SEPARATOR}FCFA`;
}
