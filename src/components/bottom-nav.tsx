"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function BottomNav() {
  const pathname = usePathname();
  const homeActive = isActive(pathname, "/");
  const historyActive = isActive(pathname, "/transactions");

  return (
    <nav
      aria-label="Navigation principale"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-surface md:sticky md:top-0 md:bottom-auto md:border-t-0 md:border-b"
    >
      <div className="mx-auto flex h-16 max-w-md items-center justify-around px-4 md:max-w-2xl md:justify-between md:px-5 lg:max-w-4xl">
        <div className="hidden items-center gap-2.5 md:flex">
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary text-body font-bold text-on-primary"
          >
            T
          </span>
          <span className="text-heading font-bold tracking-tight text-text">Trackwall</span>
        </div>

        <div className="flex w-full items-center justify-around md:w-auto md:gap-6">
          <Link
            href="/"
            aria-current={homeActive ? "page" : undefined}
            className={`flex min-h-11 min-w-16 flex-col items-center justify-center gap-0.5 text-caption transition-colors duration-150 md:flex-row md:gap-2 ${
              homeActive ? "font-semibold text-primary" : "text-muted hover:text-text"
            }`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-5"
            >
              <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />
            </svg>
            <span>Accueil</span>
          </Link>

          <Link
            href="/transactions/nouvelle"
            aria-label="Ajouter une transaction"
            className="flex size-13 items-center justify-center rounded-full bg-primary text-on-primary transition-opacity duration-150 hover:opacity-90 md:hidden"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              className="size-6"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
          </Link>

          <Link
            href="/transactions"
            aria-current={historyActive ? "page" : undefined}
            className={`flex min-h-11 min-w-16 flex-col items-center justify-center gap-0.5 text-caption transition-colors duration-150 md:flex-row md:gap-2 ${
              historyActive ? "font-semibold text-primary" : "text-muted hover:text-text"
            }`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-5"
            >
              <circle cx="12" cy="12" r="9" />
              <polyline points="12 7 12 12 15.5 14" />
            </svg>
            <span>Historique</span>
          </Link>

          <Link
            href="/transactions/nouvelle"
            className="hidden min-h-10 items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-caption font-semibold text-on-primary transition-opacity duration-150 hover:opacity-90 md:inline-flex"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              className="size-4"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
            <span>Ajouter</span>
          </Link>
        </div>
      </div>
    </nav>
  );
}
