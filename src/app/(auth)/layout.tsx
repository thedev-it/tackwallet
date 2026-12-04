export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col justify-center bg-bg px-5 py-10 text-text">
      <div className="mx-auto w-full max-w-sm">
        <p className="mb-8 text-title font-bold">Trackwall</p>
        {children}
      </div>
    </div>
  );
}
