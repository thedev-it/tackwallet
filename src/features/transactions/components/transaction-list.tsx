"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Notice } from "@/components/ui/notice";
import { secondaryButtonClass } from "@/components/ui/styles";
import { formatDayGroupLabel, toDateInputValue } from "@/lib/dates";
import { loadMoreTransactionsAction } from "../load-more-action";
import type { TransactionListItem } from "../queries";
import { TransactionRow } from "./transaction-row";

type TransactionListProps = {
  initialItems: TransactionListItem[];
  initialCursor: string | null;
};

type DayGroup = {
  key: string;
  label: string;
  items: TransactionListItem[];
};

export function TransactionList({ initialItems, initialCursor }: TransactionListProps) {
  const [items, setItems] = useState<TransactionListItem[]>(initialItems);
  const [cursor, setCursor] = useState<string | null>(initialCursor);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const groups = useMemo<DayGroup[]>(() => {
    const grouped: DayGroup[] = [];
    const byKey = new Map<string, DayGroup>();

    for (const transaction of items) {
      const occurredDate = new Date(transaction.occurredAt);
      const key = toDateInputValue(occurredDate);
      let group = byKey.get(key);

      if (!group) {
        group = {
          key,
          label: formatDayGroupLabel(occurredDate),
          items: [],
        };
        byKey.set(key, group);
        grouped.push(group);
      }

      group.items.push(transaction);
    }

    return grouped;
  }, [items]);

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
    <div className="space-y-6">
      {groups.map((group) => (
        <section key={group.key} aria-label={group.label} className="space-y-2">
          <h2 className="text-caption font-medium text-muted">{group.label}</h2>
          <ul className="rounded-md border border-border bg-surface px-4 [&>li:last-child>a]:border-b-0">
            {group.items.map((transaction) => (
              <li key={transaction.id}>
                <TransactionRow transaction={transaction} />
              </li>
            ))}
          </ul>
        </section>
      ))}

      {error ? (
        <div>
          <Notice tone="danger">{error}</Notice>
        </div>
      ) : null}

      <div ref={sentinelRef} className="pt-2">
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
