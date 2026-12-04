import Link from "next/link";

import { WalletDot } from "@/components/wallet-dot";
import { formatDate } from "@/lib/dates";
import { formatSignedFcfa } from "@/lib/money";
import { walletLabel } from "@/features/wallets/wallet-meta";
import type { TransactionListItem } from "../queries";

export function TransactionRow({ transaction }: { transaction: TransactionListItem }) {
  return (
    <Link
      href={`/transactions/${transaction.id}`}
      className="flex min-h-12 items-center justify-between gap-3 border-b border-border py-3"
    >
      <div className="min-w-0">
        <p className="truncate text-body font-medium">{transaction.category.name}</p>
        <p className="mt-0.5 flex items-center gap-1.5 text-caption text-muted">
          <WalletDot type={transaction.wallet.type} />
          <span>{walletLabel(transaction.wallet.type)}</span>
          <span aria-hidden="true">·</span>
          <span>{formatDate(transaction.occurredAt)}</span>
        </p>
      </div>
      <p
        className={`shrink-0 text-body font-medium tabular-nums ${
          transaction.type === "INCOME" ? "text-accent" : "text-text"
        }`}
      >
        {formatSignedFcfa(transaction.amount, transaction.type)}
      </p>
    </Link>
  );
}
