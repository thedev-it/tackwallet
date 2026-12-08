import { BottomNav } from "@/components/bottom-nav";
import { requireUser } from "@/lib/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireUser();

  return (
    <div className="min-h-dvh bg-bg text-text md:flex md:flex-col">
      <div className="hidden md:block">
        <BottomNav />
      </div>
      <main className="mx-auto w-full max-w-md px-5 pb-24 pt-6 md:max-w-2xl md:pb-12 md:pt-8 lg:max-w-4xl">
        {children}
      </main>
      <div className="md:hidden">
        <BottomNav />
      </div>
    </div>
  );
}
