"use client";

import * as React from "react";
import Link from "next/link";
import { BookOpen, Landmark, ArrowUpRight } from "lucide-react";
import { Badge, ValueBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/misc";
import { cn } from "@/lib/utils";

type Row = Record<string, unknown>;

const CATEGORIES = ["Prophetic History", "Revelation", "Civilization", "Religion / Culture", "Modern", "Other"];

export function TimelineView({ rows }: { rows: Row[] }) {
  const [cat, setCat] = React.useState<string | null>(null);
  const [onlyRevelation, setOnlyRevelation] = React.useState(false);

  const filtered = rows.filter((r) => {
    if (cat && String(r.category ?? "") !== cat) return false;
    if (onlyRevelation && !r.revelationEstablished) return false;
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant={cat === null ? "teal" : "outline"}
          size="sm"
          onClick={() => setCat(null)}
        >
          All
        </Button>
        {CATEGORIES.map((c) => (
          <Button
            key={c}
            variant={cat === c ? "teal" : "outline"}
            size="sm"
            onClick={() => setCat(cat === c ? null : c)}
          >
            {c}
          </Button>
        ))}
        <label className="ml-auto flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            checked={onlyRevelation}
            onChange={(e) => setOnlyRevelation(e.target.checked)}
            className="h-4 w-4 rounded border-input"
          />
          Only events with revelation basis
        </label>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm bg-teal-soft ring-1 ring-teal/40" />
          What revelation establishes
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm bg-muted ring-1 ring-border" />
          Historical context (not revelation)
        </span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No timeline events" description="Adjust filters or add an event." />
      ) : (
        <ol className="relative space-y-6 border-l-2 border-border pl-6">
          {filtered.map((r) => (
            <li key={r.id as string} className="relative">
              <span className="absolute -left-[31px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-background bg-teal" />
              <div className="rounded-xl border bg-card p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-muted-foreground">
                    {String(r.periodOrApproximation ?? "—")}
                  </span>
                  {r.category ? <ValueBadge value={String(r.category)} /> : null}
                  {r.confidence ? <ValueBadge value={String(r.confidence)} /> : null}
                  {r.historicalSeedLevel ? (
                    <Badge tone="neutral">Seed: {String(r.historicalSeedLevel)}</Badge>
                  ) : null}
                  <Button asChild variant="ghost" size="sm" className="ml-auto h-7">
                    <Link href={`/timeline/${r.id}`}>
                      Detail <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>
                <h3 className="mt-1.5 font-serif text-lg font-semibold">
                  {String(r.eventOrEra ?? "Untitled event")}
                </h3>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <Section
                    icon={BookOpen}
                    label="What revelation establishes"
                    text={r.revelationEstablished as string}
                    tone="revelation"
                  />
                  <Section
                    icon={Landmark}
                    label="Historical context"
                    text={r.historicalContext as string}
                    tone="context"
                  />
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

function Section({
  icon: Icon,
  label,
  text,
  tone,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  text?: string | null;
  tone: "revelation" | "context";
}) {
  return (
    <div
      className={cn(
        "rounded-lg border p-3",
        tone === "revelation"
          ? "border-teal/30 bg-teal-soft/40"
          : "border-border bg-muted/40"
      )}
    >
      <div
        className={cn(
          "mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide",
          tone === "revelation" ? "text-teal" : "text-muted-foreground"
        )}
      >
        <Icon className="h-3.5 w-3.5" /> {label}
      </div>
      <p className="text-sm">
        {text ? text : <span className="text-muted-foreground">—</span>}
      </p>
    </div>
  );
}
