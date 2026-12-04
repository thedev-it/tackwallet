export default function AppLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-live="polite">
      <span className="sr-only">Chargement…</span>
      <div className="h-7 w-44 rounded-sm bg-surface" />
      <div className="grid grid-cols-3 gap-2">
        {[0, 1, 2].map((index) => (
          <div key={index} className="h-24 rounded-sm bg-surface" />
        ))}
      </div>
      <div className="space-y-2">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="h-14 rounded-sm bg-surface" />
        ))}
      </div>
    </div>
  );
}
