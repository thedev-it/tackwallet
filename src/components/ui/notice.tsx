type NoticeTone = "success" | "warning" | "danger" | "info";

const TONE_CLASS: Record<NoticeTone, string> = {
  success: "border-accent text-accent",
  warning: "border-warning text-warning",
  danger: "border-danger text-danger",
  info: "border-border text-muted",
};

type NoticeProps = {
  tone?: NoticeTone;
  children: React.ReactNode;
};

export function Notice({ tone = "info", children }: NoticeProps) {
  return (
    <p
      role={tone === "danger" ? "alert" : "status"}
      className={`rounded-sm border bg-surface px-3 py-2 text-caption ${TONE_CLASS[tone]}`}
    >
      {children}
    </p>
  );
}
