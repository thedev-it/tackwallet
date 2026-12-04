"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { Notice } from "@/components/ui/notice";
import { secondaryButtonClass } from "@/components/ui/styles";
import { loadMoreTransactionsAction } from "../load-more-action";
import type { TransactionListItem } from "../queries";
import { TransactionRow } from "./transaction-row";

type TransactionListProps = {
  initialItems: TransactionListItem[];
  initialCursor: string | null;
};

export function TransactionList({ initialItems, initialCursor }: TransactionListProps) {
  const [items, setItems] = useState<TransactionListItem[]>(initialItems);
  const [cursor, setCursor] = useState<string | null>(initialCursor);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const loadMore = useCallback(async () => {
    if (!cursor || loading) return;

    setLoading(true);
    setError(null);

    try {
      const page = await loadMoreTransactionsAction(cursor);
      setItems((previous) => [...previous, ...page.items]);
      setCursor(page.nextCursor);
    } catch {
      setError("Le chargement a échoué. Réessaie.");
    } finally {
      setLoading(false);
    }
  }, [cursor, loading]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !cursor) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) void loadMore();
      },
      { rootMargin: "200px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [cursor, loadMore]);

  return (
    <div>
      <ul>
        {items.map((transaction) => (
          <li key={transaction.id}>
            <TransactionRow transaction={transaction} />
          </li>
        ))}
      </ul>

      {error ? (
        <div className="mt-3">
          <Notice tone="danger">{error}</Notice>
        </div>
      ) : null}

      <div ref={sentinelRef} className="pt-4">
        {cursor ? (
          <button
            type="button"
            onClick={() => void loadMore()}
            disabled={loading}
            className={secondaryButtonClass}
          >
            {loading ? "Chargement…" : "Charger plus"}
          </button>
        ) : (
          <p className="text-center text-caption text-muted">Tu as tout vu.</p>
        )}
      </div>
    </div>
  );
}
