export function AuthBrand({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-primary text-heading font-bold text-on-primary"
      >
        T
      </span>
      <span className="text-heading font-bold tracking-tight text-text">Trackwall</span>
    </div>
  );
}
