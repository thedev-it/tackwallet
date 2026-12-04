import type { WalletType } from "@prisma/client";

export const WALLET_TYPES: readonly WalletType[] = ["AIRTEL", "MTN", "CASH"] as const;

type WalletMeta = {
  label: string;
  /** Pastille de couleur identique dans les deux thèmes (jamais de logo). */
  dotClass: string;
};

export const WALLET_META: Record<WalletType, WalletMeta> = {
  AIRTEL: { label: "Airtel Money", dotClass: "bg-dot-airtel" },
  MTN: { label: "MTN MoMo", dotClass: "bg-dot-mtn" },
  CASH: { label: "Espèces", dotClass: "bg-dot-cash" },
};

export function walletLabel(type: WalletType): string {
  return WALLET_META[type].label;
}
