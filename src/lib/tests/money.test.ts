import { describe, expect, it } from "vitest";

import { formatAmount, formatFcfa, formatSignedFcfa } from "@/lib/money";

const NBSP = "\u00A0";

describe("formatFcfa", () => {
  it("sépare les milliers par une espace insécable", () => {
    expect(formatFcfa(125000)).toBe(`125${NBSP}000${NBSP}FCFA`);
  });

  it("n'affiche jamais de décimale", () => {
    expect(formatFcfa(0)).toBe(`0${NBSP}FCFA`);
    expect(formatFcfa(999)).toBe(`999${NBSP}FCFA`);
  });

  it("affiche le signe moins d'un solde négatif", () => {
    expect(formatFcfa(-4000)).toBe(`\u22124${NBSP}000${NBSP}FCFA`);
    expect(formatAmount(-1250000)).toBe(`\u22121${NBSP}250${NBSP}000`);
  });
});

describe("formatSignedFcfa", () => {
  it("préfixe les dépenses par − et les revenus par +", () => {
    expect(formatSignedFcfa(5000, "EXPENSE")).toBe(`\u2212 5${NBSP}000${NBSP}FCFA`);
    expect(formatSignedFcfa(20000, "INCOME")).toBe(`+ 20${NBSP}000${NBSP}FCFA`);
  });
});
