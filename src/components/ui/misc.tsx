import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Separator({
  className,
  orientation = "horizontal",
}: {
  className?: string;
  orientation?: "horizontal" | "vertical";
}) {
  return (
    <div
      role="separator"
      className={cn(
        "shrink-0 bg-border",
        orientation === "horizontal" ? "h-px w-full" : "h-full w-px",
        className
      )}
    />
  );
}

/** Empty state with a clear instruction (build prompt §7.4, §14). */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-dashed bg-card/40 px-6 py-14 text-center",
        className
      )}
    >
      {Icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <h3 className="text-base font-medium text-foreground">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/** Loading skeleton block. */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-md bg-muted", className)} />;
}

/** Page header with title, optional description and right-aligned actions. */
export function PageHeader({
  title,
  description,
  children,
  arabic,
}: {
  title: string;
  description?: string;
  children?: React.ReactNode;
  arabic?: string;
}) {
  return (
    <div className="flex flex-col gap-4 pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1">
        <div className="flex items-baseline gap-3">
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-foreground">
            {title}
          </h1>
          {arabic && <span className="arabic text-xl text-teal">{arabic}</span>}
        </div>
        {description && (
          <p className="max-w-2xl text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {children && <div className="flex items-center gap-2">{children}</div>}
    </div>
  );
}

/** A small labelled field row used on detail pages. */
export function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1", className)}>
      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="text-sm text-foreground">{children || "—"}</dd>
    </div>
  );
}

/** Quiet inline note box (e.g. the "comparative study is subordinate" notice). */
export function NoticeBox({
  children,
  tone = "teal",
}: {
  children: React.ReactNode;
  tone?: "teal" | "gold" | "review" | "blocked";
}) {
  const tones: Record<string, string> = {
    teal: "border-teal/30 bg-teal-soft/50 text-teal",
    gold: "border-gold/30 bg-gold-soft/50 text-gold",
    review: "border-review/30 bg-review-soft/50 text-review",
    blocked: "border-blocked/40 bg-blocked-soft/60 text-blocked",
  };
  return (
    <div className={cn("rounded-lg border px-4 py-3 text-sm", tones[tone])}>
      {children}
    </div>
  );
}

export function CountStat({
  label,
  value,
  href,
  tone,
}: {
  label: string;
  value: React.ReactNode;
  href?: string;
  tone?: "default" | "review" | "blocked" | "verified";
}) {
  const toneCls =
    tone === "review"
      ? "text-review"
      : tone === "blocked"
        ? "text-blocked"
        : tone === "verified"
          ? "text-verified"
          : "text-foreground";
  const inner = (
    <>
      <div className={cn("text-2xl font-semibold tabular-nums", toneCls)}>{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </>
  );
  if (href) {
    return (
      <Link
        href={href}
        className="rounded-lg border bg-card p-4 transition-colors hover:border-teal/40 hover:bg-accent/40"
      >
        {inner}
      </Link>
    );
  }
  return <div className="rounded-lg border bg-card p-4">{inner}</div>;
}
