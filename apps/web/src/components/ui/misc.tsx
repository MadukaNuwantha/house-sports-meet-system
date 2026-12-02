import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function PageHeader({
  crumbs,
  title,
  subtitle,
  actions,
}: {
  crumbs: { label: string; href?: string }[];
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6">
      <nav className="mb-4 flex items-center gap-2 text-sm text-fg-muted">
        <Link href="/dashboard" className="hover:text-fg">Home</Link>
        {crumbs.map((c) => (
          <span key={c.label} className="flex items-center gap-2">
            <ChevronRight className="size-3.5" />
            {c.href ? <Link href={c.href} className="hover:text-fg">{c.label}</Link> : <span className="text-fg">{c.label}</span>}
          </span>
        ))}
      </nav>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-fg">{title}</h1>
          {subtitle && <div className="mt-1 text-[15px] text-fg-muted">{subtitle}</div>}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}

export function Progress({ value, className, color }: { value: number; className?: string; color?: string }) {
  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-muted", className)}>
      <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${Math.min(100, Math.max(0, value))}%`, background: color }} />
    </div>
  );
}

export function BigNumber({ value, unit, className }: { value: React.ReactNode; unit?: string; className?: string }) {
  return (
    <span className={cn("text-fg", className)}>
      <span className="text-2xl font-semibold tabular-nums">{value}</span>
      {unit && <span className="ml-1 text-sm text-fg-muted">{unit}</span>}
    </span>
  );
}

export function EmptyState({ icon, title, children }: { icon?: React.ReactNode; title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
      {icon && <div className="mb-1 rounded-full bg-muted p-3 text-fg-muted">{icon}</div>}
      <p className="font-medium text-fg">{title}</p>
      {children && <div className="max-w-md text-sm text-fg-muted">{children}</div>}
    </div>
  );
}

export function Select({ className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn("h-11 sm:h-9 rounded-lg border border-border bg-card px-3 pr-8 text-sm text-fg outline-none focus:ring-2 focus:ring-accent/30", className)}
      {...props}
    />
  );
}

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn("h-11 sm:h-9 rounded-lg border border-border bg-card px-3 text-sm text-fg outline-none placeholder:text-fg-subtle focus:ring-2 focus:ring-accent/30", className)}
      {...props}
    />
  );
}

export function Table({ className, ...props }: React.TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className="overflow-x-auto">
      <table className={cn("w-full text-sm [&_td]:px-5 [&_td]:py-3 [&_th]:px-5 [&_th]:py-2.5 [&_th]:text-left [&_th]:text-xs [&_th]:font-medium [&_th]:text-fg-muted [&_thead]:border-b [&_thead]:border-border [&_tbody_tr]:border-b [&_tbody_tr]:border-border [&_tbody_tr:last-child]:border-0 [&_tbody_tr:hover]:bg-muted/50", className)} {...props} />
    </div>
  );
}

export function DateBadge({ date }: { date: string }) {
  const d = new Date(date + "T00:00:00");
  return (
    <div className="flex size-11 shrink-0 flex-col items-center justify-center rounded-lg bg-accent-soft text-accent">
      <span className="text-sm leading-none font-semibold">{d.getDate()}</span>
      <span className="mt-0.5 text-[10px] leading-none font-medium">{d.toLocaleString("en", { month: "short" })}</span>
    </div>
  );
}
