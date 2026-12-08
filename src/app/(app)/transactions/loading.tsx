export default function TransactionsLoading() {
  return (
    <div className="animate-pulse space-y-6 md:mx-auto md:max-w-2xl" aria-busy="true" aria-live="polite">
      <span className="sr-only">Chargement…</span>

      <div className="space-y-1.5">
        <div className="h-3.5 w-24 rounded-sm bg-surface" />
        <div className="h-7 w-36 rounded-sm bg-surface" />
      </div>

      <div className="space-y-3">
        <div className="h-3.5 w-32 rounded-sm bg-surface" />
        <div className="space-y-3">
          {[0, 1, 2, 3].map((index) => (
            <div key={index} className="h-16 rounded-md bg-surface" />
          ))}
        </div>
      </div>
    </div>
  );
}
