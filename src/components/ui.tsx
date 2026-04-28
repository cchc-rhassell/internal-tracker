import { cn } from "@/lib/utils";

export function Panel({
  title,
  action,
  children,
  className
}: {
  title?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-lg border border-line bg-panel p-4 shadow-glow", className)}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title ? <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">{title}</h2> : <span />}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function MetricCard({
  label,
  value,
  detail,
  accent = "blue"
}: {
  label: string;
  value: React.ReactNode;
  detail?: React.ReactNode;
  accent?: "blue" | "green" | "amber" | "cyan";
}) {
  const accentClasses = {
    blue: "border-t-blue",
    green: "border-t-green",
    amber: "border-t-amber",
    cyan: "border-t-cyan"
  };

  return (
    <div className={cn("min-h-24 rounded-lg border border-line border-t-2 bg-panel p-4", accentClasses[accent])}>
      <div className="text-xs font-medium uppercase tracking-[0.14em] text-muted">{label}</div>
      <div className="mt-2 text-2xl font-semibold leading-none text-ink">{value}</div>
      {detail ? <div className="mt-2 text-xs text-muted">{detail}</div> : null}
    </div>
  );
}

export function EmptyState({ label }: { label: string }) {
  return (
    <div className="flex min-h-40 items-center justify-center rounded-md border border-dashed border-line text-sm text-muted">
      {label}
    </div>
  );
}

export function Badge({
  children,
  tone = "blue"
}: {
  children: React.ReactNode;
  tone?: "blue" | "green" | "amber" | "cyan" | "muted";
}) {
  const tones = {
    blue: "bg-blue/15 text-blue",
    green: "bg-green/15 text-green",
    amber: "bg-amber/15 text-amber",
    cyan: "bg-cyan/15 text-cyan",
    muted: "bg-panel-soft text-muted"
  };
  return <span className={cn("rounded px-2 py-1 text-xs font-medium", tones[tone])}>{children}</span>;
}

export function Field({
  label,
  children
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="grid gap-1.5 text-xs font-medium uppercase tracking-[0.12em] text-muted">
      {label}
      {children}
    </label>
  );
}

export const inputClass =
  "focus-ring min-h-10 w-full rounded-md border border-line bg-panel-soft px-3 py-2 text-sm text-ink placeholder:text-muted";

export const buttonClass =
  "focus-ring inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-blue px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue/90 disabled:cursor-not-allowed disabled:opacity-50";

export const secondaryButtonClass =
  "focus-ring inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-line bg-panel-soft px-4 py-2 text-sm font-semibold text-ink transition hover:border-blue/70";
