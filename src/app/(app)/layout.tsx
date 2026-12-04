import { BottomNav } from "@/components/bottom-nav";
import { requireUser } from "@/lib/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireUser();

  return (
    <div className="min-h-dvh bg-bg text-text">
      <main className="mx-auto w-full max-w-md px-5 pb-28 pt-6">{children}</main>
      <BottomNav />
    </div>
  );
}
