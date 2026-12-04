"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavItem = {
  href: string;
  label: string;
  icon: React.ReactNode;
};

const icons = {
  home: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
      className="size-5"
    >
      <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />
    </svg>
  ),
  list: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
      className="size-5"
    >
      <path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" strokeLinecap="round" />
    </svg>
  ),
};

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Accueil", icon: icons.home },
  { href: "/transactions", label: "Historique", icon: icons.list },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function BottomNav() {
  const pathname = usePathname();
  const [first, ...rest] = NAV_ITEMS;

  return (
    <nav
      aria-label="Navigation principale"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-surface"
    >
      <div className="mx-auto grid h-16 w-full max-w-md grid-cols-3 items-center px-5">
        <NavLink item={first} active={isActive(pathname, first.href)} />

        <div className="flex justify-center">
          <Link
            href="/transactions/nouvelle"
            aria-label="Ajouter une transaction"
            className="flex size-[52px] -translate-y-4 items-center justify-center rounded-full bg-primary text-on-primary transition-colors duration-200 ease-out"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
              className="size-6"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
          </Link>
        </div>

        <div className="flex justify-end">
          <NavLink item={rest[0]} active={isActive(pathname, rest[0].href)} align="end" />
        </div>
      </div>
    </nav>
  );
}

function NavLink({ item, active, align }: { item: NavItem; active: boolean; align?: "end" }) {
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={`flex min-h-11 flex-col items-center justify-center gap-1 text-caption ${
        align === "end" ? "items-end" : ""
      } ${active ? "font-semibold text-text" : "text-muted"}`}
    >
      {item.icon}
      <span>{item.label}</span>
      <span
        aria-hidden="true"
        className={`h-0.5 w-4 rounded-full ${active ? "bg-primary" : "bg-transparent"}`}
      />
    </Link>
  );
}
