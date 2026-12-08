import { WalletDot } from "@/components/wallet-dot";
import { formatFcfa } from "@/lib/money";
import type { WalletSummary } from "../queries";
import { WALLET_META } from "../wallet-meta";

export function WalletCards({ wallets }: { wallets: WalletSummary[] }) {
  const columnsClass =
    wallets.length === 1
      ? "grid-cols-1"
      : wallets.length === 2
        ? "grid-cols-2"
        : "grid-cols-3";

  return (
    <ul className={`grid gap-2.5 md:gap-3 ${columnsClass}`}>
      {wallets.map((wallet) => (
        <li
          key={wallet.id}
          className="flex flex-col justify-between rounded-md border border-border bg-surface p-3.5"
        >
          <p className="flex items-start gap-1.5 text-caption text-muted">
            <span className="mt-1 shrink-0">
              <WalletDot type={wallet.type} />
            </span>
            <span className="leading-tight">{WALLET_META[wallet.type].label}</span>
          </p>
          <p className="mt-3 text-body font-bold tabular-nums text-text sm:text-heading">
            {formatFcfa(wallet.balance)}
          </p>
        </li>
      ))}
    </ul>
  );
}
