import { AuthBrand } from "@/features/auth/components/auth-brand";

const DESKTOP_WALLETS = [
  { name: "Airtel Money", dotClass: "bg-dot-airtel", amount: "85 000 FCFA" },
  { name: "MTN MoMo", dotClass: "bg-dot-mtn", amount: "42 500 FCFA" },
  { name: "Espèces", dotClass: "bg-dot-cash", amount: "18 000 FCFA" },
] as const;

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-bg text-text md:justify-center md:px-8 md:py-12">
      <div className="mx-auto flex w-full flex-1 flex-col md:flex-none lg:grid lg:max-w-5xl lg:grid-cols-12 lg:items-center lg:gap-12">
        <aside
          aria-label="Présentation de Trackwall"
          className="hidden lg:col-span-6 lg:flex lg:flex-col lg:gap-8"
        >
          <AuthBrand />

          <div className="space-y-3">
            <h2 className="text-display font-bold tracking-tight text-text">
              Ton argent au même endroit.
            </h2>
            <p className="max-w-md text-body text-muted">
              Suis tes soldes Airtel Money, MTN MoMo et espèces sans prise de tête. Saisie rapide,
              chiffres exacts.
            </p>
          </div>

          <div className="rounded-md border border-border bg-surface p-5">
            <div className="flex items-baseline justify-between border-b border-border pb-4">
              <div>
                <p className="text-caption text-muted">Solde total</p>
                <p className="mt-1 text-display font-bold tabular-nums text-text">145 500 FCFA</p>
              </div>
              <span className="text-caption font-medium tabular-nums text-accent">
                + 12 000 FCFA cette semaine
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              {DESKTOP_WALLETS.map((wallet) => (
                <div
                  key={wallet.name}
                  className="rounded-sm border border-border bg-bg p-3"
                >
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${wallet.dotClass}`}
                    />
                    <span className="truncate text-caption text-muted">{wallet.name}</span>
                  </div>
                  <p className="mt-2 text-body font-semibold tabular-nums text-text">
                    {wallet.amount}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-5 py-8 md:flex-none md:rounded-md md:border md:border-border md:bg-surface md:p-8 lg:col-span-6">
          {children}
        </main>
      </div>
    </div>
  );
}
