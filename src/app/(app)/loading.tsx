export default function AppLoading() {
  return (
    <div className="animate-pulse space-y-6" aria-busy="true" aria-live="polite">
      <span className="sr-only">Chargement…</span>

      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-3.5 w-16 rounded-sm bg-surface" />
          <div className="h-6 w-32 rounded-sm bg-surface" />
        </div>
        <div className="h-11 w-11 rounded-full bg-surface" />
      </div>

      <div className="space-y-6 lg:grid lg:grid-cols-12 lg:items-start lg:gap-6 lg:space-y-0">
        <div className="space-y-6 lg:col-span-5">
          <div className="h-32 rounded-md bg-surface" />

          <div className="space-y-3">
            <div className="h-4 w-32 rounded-sm bg-surface" />
            <div className="grid grid-cols-3 gap-2.5 md:gap-3">
              {[0, 1, 2].map((index) => (
                <div key={index} className="h-24 rounded-md bg-surface" />
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-3 lg:col-span-7">
          <div className="h-4 w-40 rounded-sm bg-surface" />
          <div className="h-52 rounded-md bg-surface" />
        </div>
      </div>
    </div>
  );
}
