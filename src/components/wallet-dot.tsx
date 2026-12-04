import type { WalletType } from "@prisma/client";

import { WALLET_META } from "@/features/wallets/wallet-meta";

export function WalletDot({ type }: { type: WalletType }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block size-2.5 shrink-0 rounded-full ${WALLET_META[type].dotClass}`}
    />
  );
}
