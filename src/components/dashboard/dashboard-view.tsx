import Link from "next/link";
import { ArrowRight, Plus, ShieldAlert, Clock, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CountStat, NoticeBox, Separator } from "@/components/ui/misc";
import { DonutChart, BarStatus, LegendList, type Datum } from "@/components/charts";
import { relativeTime, truncate } from "@/lib/utils";

export type DashboardData = {
  currentFocus: {
    topic: string;
    arabic?: string;
    pillar: string;
    centralQuestion: string;
    nextAction: string;
    topicId?: string;
  } | null;
  roadmap: { currentWeek: number; total: number; phase: string; weeklyTopic: string };
  counts: {
    topics: number;
    sources: number;
    openResearch: number;
    awaitingScholar: number;
    blockedClaims: number;
    reviewClaims: number;
    readyToPublish: number;
    recordingToday: number;
  };
  topicByPillar: Datum[];
  contentByStatus: Datum[];
  researchByStatus: Datum[];
  recent: { id: string; type: string; title: string; href: string; updatedAt: string }[];
  pipeline: { stage: string; count: number }[];
};

export function DashboardView({ data }: { data: DashboardData }) {
  const pct = Math.round((data.roadmap.currentWeek / data.roadmap.total) * 100);

  return (
    <div className="space-y-6">
      {/* Hero / current focus */}
      <div className="bg-grid overflow-hidden rounded-2xl border bg-card">
        <div className="flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between md:p-8">
          <div className="max-w-2xl space-y-3">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-teal">
              <Sparkles className="h-3.5 w-3.5" /> Current learning focus
            </div>
            {data.currentFocus ? (
              <>
                <div className="flex flex-wrap items-baseline gap-3">
                  <h2 className="font-serif text-3xl font-semibold tracking-tight">
                    {data.currentFocus.topic}
                  </h2>
                  {data.currentFocus.arabic && (
                    <span className="arabic text-2xl text-teal">
                      {data.currentFocus.arabic}
                    </span>
                  )}
                  <Badge tone="teal">{data.currentFocus.pillar}</Badge>
                </div>
                <p className="text-pretty text-muted-foreground">
                  {data.currentFocus.centralQuestion}
                </p>
                <div className="flex items-start gap-2 rounded-lg border border-teal/20 bg-teal-soft/40 px-3 py-2 text-sm">
                  <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                  <span>
                    <span className="font-medium">Next action:</span>{" "}
                    {data.currentFocus.nextAction}
                  </span>
                </div>
              </>
            ) : (
              <p className="text-muted-foreground">
                No current focus set. Import the workbook or pick a topic to begin.
              </p>
            )}
          </div>

          <div className="shrink-0 rounded-xl border bg-background/60 p-5 text-center">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">
              Roadmap
            </div>
            <div className="mt-1 font-serif text-4xl font-semibold tabular-nums">
              {data.roadmap.currentWeek}
              <span className="text-lg text-muted-foreground">/{data.roadmap.total}</span>
            </div>
            <div className="mt-2 h-2 w-44 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-teal" style={{ width: `${pct}%` }} />
            </div>
            <div className="mt-2 text-xs text-muted-foreground">
              {data.roadmap.phase} · {pct}% complete
            </div>
            <Button asChild variant="ghost" size="sm" className="mt-3">
              <Link href="/roadmap">
                View roadmap <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Quick add */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
          Quick add
        </span>
        {[
          { label: "Topic", href: "/topics/new" },
          { label: "Source", href: "/sources/new" },
          { label: "Note", href: "/notes/new" },
          { label: "Claim", href: "/claims/new" },
          { label: "Research question", href: "/research/new" },
          { label: "Video", href: "/studio/videos/new" },
        ].map((q) => (
          <Button key={q.href} asChild variant="outline" size="sm">
            <Link href={q.href}>
              <Plus className="h-3.5 w-3.5" /> {q.label}
            </Link>
          </Button>
        ))}
      </div>

      {/* Stat row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        <CountStat
          label="Recording today"
          value={data.counts.recordingToday}
          href="/studio"
          tone={data.counts.recordingToday > 0 ? "verified" : undefined}
        />
        <CountStat label="Topics" value={data.counts.topics} href="/topics" />
        <CountStat label="Sources" value={data.counts.sources} href="/sources" />
        <CountStat
          label="Open research"
          value={data.counts.openResearch}
          href="/research"
          tone="review"
        />
        <CountStat
          label="Awaiting scholar"
          value={data.counts.awaitingScholar}
          href="/research"
          tone="review"
        />
        <CountStat
          label="Blocked claims"
          value={data.counts.blockedClaims}
          href="/claims"
          tone="blocked"
        />
        <CountStat
          label="Ready to publish"
          value={data.counts.readyToPublish}
          href="/studio/videos"
          tone="verified"
        />
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Topics by pillar</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-[1fr,auto] items-center gap-4">
            <DonutChart data={data.topicByPillar} />
            <div className="w-40">
              <LegendList data={data.topicByPillar.slice(0, 6)} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Videos by stage</CardTitle>
          </CardHeader>
          <CardContent>
            <BarStatus data={data.contentByStatus} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Research by status</CardTitle>
          </CardHeader>
          <CardContent>
            <BarStatus data={data.researchByStatus} />
          </CardContent>
        </Card>
      </div>

      {/* Lower grid: claims risk + recent + pipeline */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>Claims risk</CardTitle>
            <ShieldAlert className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between rounded-lg border border-blocked/30 bg-blocked-soft/50 px-3 py-2 text-sm">
              <span className="text-blocked">Blocked from publication</span>
              <span className="font-semibold tabular-nums text-blocked">
                {data.counts.blockedClaims}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-review/30 bg-review-soft/50 px-3 py-2 text-sm">
              <span className="text-review">Awaiting scholar review</span>
              <span className="font-semibold tabular-nums text-review">
                {data.counts.reviewClaims}
              </span>
            </div>
            <Button asChild variant="ghost" size="sm" className="w-full">
              <Link href="/claims">
                Open claims register <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>Recently updated</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="space-y-1">
            {data.recent.length === 0 ? (
              <p className="py-4 text-sm text-muted-foreground">No recent activity.</p>
            ) : (
              data.recent.map((r) => (
                <Link
                  key={r.id}
                  href={r.href}
                  className="flex items-center gap-3 rounded-md px-2 py-2 text-sm hover:bg-accent/50"
                >
                  <Badge tone="neutral" className="shrink-0">
                    {r.type}
                  </Badge>
                  <span className="truncate">{truncate(r.title, 80)}</span>
                  <span className="ml-auto shrink-0 text-xs text-muted-foreground">
                    {relativeTime(r.updatedAt)}
                  </span>
                </Link>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Content pipeline strip */}
      <Card>
        <CardHeader>
          <CardTitle>Content pipeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {data.pipeline.map((p, i) => (
              <div key={p.stage} className="flex items-center gap-2">
                {i > 0 && <Separator orientation="vertical" className="h-10" />}
                <div className="min-w-[96px] rounded-lg border bg-card px-3 py-2 text-center">
                  <div className="text-lg font-semibold tabular-nums">{p.count}</div>
                  <div className="text-[11px] text-muted-foreground">{p.stage}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <NoticeBox tone="gold">
        Foundational study comes before deep comparative-religion research. Keep historical
        connections lightly seeded unless the evidence is strong.
      </NoticeBox>
    </div>
  );
}
