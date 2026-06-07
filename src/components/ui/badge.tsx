import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { toneFor, type BadgeTone } from "@/lib/lookups";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors whitespace-nowrap",
  {
    variants: {
      tone: {
        neutral: "border-border bg-muted text-muted-foreground",
        teal: "border-teal/30 bg-teal-soft text-teal",
        gold: "border-gold/30 bg-gold-soft text-gold",
        verified: "border-verified/30 bg-verified-soft text-verified",
        review: "border-review/30 bg-review-soft text-review",
        blocked: "border-blocked/30 bg-blocked-soft text-blocked",
        outline: "border-border text-foreground",
      },
    },
    defaultVariants: { tone: "neutral" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}

/** A badge whose tone is derived automatically from a lookup value. */
export function ValueBadge({
  value,
  className,
  emptyLabel = "—",
}: {
  value?: string | null;
  className?: string;
  emptyLabel?: string;
}) {
  if (!value) {
    return (
      <span className={cn("text-xs text-muted-foreground", className)}>
        {emptyLabel}
      </span>
    );
  }
  const tone = toneFor(value) as BadgeTone;
  return (
    <Badge tone={tone} className={className}>
      {value}
    </Badge>
  );
}

export { badgeVariants };
