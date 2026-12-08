export function recurrenceFrequencyLabel(frequency: string): string {
  const labels: Record<string, string> = {
    DAILY: "Quotidien",
    WEEKLY: "Hebdomadaire",
    MONTHLY: "Mensuelle",
  };
  return labels[frequency] || frequency;
}