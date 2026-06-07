"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { LayoutGrid, Table2, Check, Circle, CircleDot } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge, ValueBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { saveRecord } from "@/server/record-actions";
import { cn, truncate } from "@/lib/utils";

type Row = Record<string, unknown>;

const stateOf = (s: string) =>
  /complete/i.test(s) ? "done" : /progress/i.test(s) ? "active" : "todo";

export function RoadmapView({ rows }: { rows: Row[] }) {
  const router = useRouter();
  const [optimistic, setOptimistic] = React.useState<Record<string, string>>({});
  const statusOf = (r: Row) => optimistic[r.id as string] ?? String(r.status ?? "Not Started");

  const done = rows.filter((r) => stateOf(statusOf(r)) === "done").length;
  const pct = rows.length ? Math.round((done / rows.length) * 100) : 0;
  const currentWeek =
    rows.find((r) => stateOf(statusOf(r)) === "active") ??
    rows.find((r) => stateOf(statusOf(r)) === "todo");

  const setStatus = async (r: Row, status: string) => {
    const id = r.id as string;
    setOptimistic((o) => ({ ...o, [id]: status }));
    const res = await saveRecord("roadmap", id, { status });
    if (!res.ok) {
      toast.error("Could not update week");
      setOptimistic((o) => {
        const n = { ...o };
        delete n[id];
        return n;
      });
      return;
    }
    toast.success(`Week ${r.week} → ${status}`);
    router.refresh();
  };

  return (
    <div className="space-y-5">
      {/* Progress header */}
      <div className="rounded-xl border bg-card p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Progress</div>
            <div className="font-serif text-3xl font-semibold tabular-nums">
              {done}
              <span className="text-lg text-muted-foreground">/{rows.length} weeks</span>
            </div>
          </div>
          {currentWeek && (
            <div className="text-right">
              <div className="text-xs uppercase tracking-widest text-muted-foreground">
                Current week
              </div>
              <div className="font-medium">
                Week {String(currentWeek.week)} · {String(currentWeek.weeklyTopic ?? "")}
              </div>
            </div>
          )}
        </div>
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-teal transition-all" style={{ width: `${pct}%` }} />
        </div>
        <div className="mt-1 text-xs text-muted-foreground">{pct}% complete</div>
      </div>

      <Tabs defaultValue="grid">
        <TabsList>
          <TabsTrigger value="grid" className="gap-1.5">
            <LayoutGrid className="h-4 w-4" /> Grid
          </TabsTrigger>
          <TabsTrigger value="table" className="gap-1.5">
            <Table2 className="h-4 w-4" /> Table
          </TabsTrigger>
        </TabsList>

        <TabsContent value="grid">
          <div className="flex flex-wrap gap-1.5">
            {rows.map((r) => {
              const st = stateOf(statusOf(r));
              return (
                <Tooltip key={r.id as string}>
                  <TooltipTrigger asChild>
                    <Link
                      href={`/roadmap/${r.id}`}
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-md border text-xs font-medium tabular-nums transition-colors",
                        st === "done" && "border-verified/40 bg-verified-soft text-verified",
                        st === "active" && "border-teal/50 bg-teal-soft text-teal ring-2 ring-teal/30",
                        st === "todo" && "bg-muted/40 text-muted-foreground hover:border-teal/40"
                      )}
                    >
                      {String(r.week)}
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent>
                    Week {String(r.week)} · {String(r.weeklyTopic ?? "")}
                    <br />
                    {String(r.primaryPillar ?? "")} — {statusOf(r)}
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </div>
          <div className="mt-4 flex gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-verified" /> Complete</span>
            <span className="flex items-center gap-1.5"><CircleDot className="h-3.5 w-3.5 text-teal" /> In progress</span>
            <span className="flex items-center gap-1.5"><Circle className="h-3.5 w-3.5" /> Not started</span>
          </div>
        </TabsContent>

        <TabsContent value="table">
          <div className="overflow-x-auto rounded-xl border bg-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-3 py-2.5">Wk</th>
                  <th className="px-3 py-2.5">Pillar</th>
                  <th className="px-3 py-2.5">Topic</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const st = stateOf(statusOf(r));
                  return (
                    <tr key={r.id as string} className="border-b last:border-0 hover:bg-accent/30">
                      <td className="px-3 py-2.5 font-medium tabular-nums">{String(r.week)}</td>
                      <td className="px-3 py-2.5">
                        {r.primaryPillar ? <ValueBadge value={String(r.primaryPillar)} /> : "—"}
                      </td>
                      <td className="px-3 py-2.5">
                        <Link href={`/roadmap/${r.id}`} className="hover:text-teal">
                          {truncate(String(r.weeklyTopic ?? "—"), 60)}
                        </Link>
                      </td>
                      <td className="px-3 py-2.5">
                        <Badge tone={st === "done" ? "verified" : st === "active" ? "teal" : "neutral"}>
                          {statusOf(r)}
                        </Badge>
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        {st !== "done" ? (
                          <Button size="sm" variant="ghost" onClick={() => setStatus(r, "Complete")}>
                            <Check className="h-3.5 w-3.5" /> Mark complete
                          </Button>
                        ) : (
                          <Button size="sm" variant="ghost" onClick={() => setStatus(r, "Not Started")}>
                            Reopen
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
