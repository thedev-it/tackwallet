import { WalletDot } from "@/components/wallet-dot";
import { formatFcfa } from "@/lib/money";
import { WALLET_META } from "../wallet-meta";
import type { WalletSummary } from "../queries";

export function WalletCards({ wallets }: { wallets: WalletSummary[] }) {
  return (
    <ul className="grid grid-cols-3 gap-2">
      {wallets.map((wallet) => (
        <li key={wallet.id} className="rounded-sm border border-border bg-surface p-3">
          <p className="flex items-center gap-1.5 text-caption text-muted">
            <WalletDot type={wallet.type} />
            <span className="leading-tight">{WALLET_META[wallet.type].label}</span>
          </p>
          <p
            className={`mt-2 text-heading tabular-nums ${
              wallet.balance < 0 ? "text-warning" : "text-text"
            }`}
          >
            {formatFcfa(wallet.balance)}
          </p>
        </li>
      ))}
    </ul>
  );
}
