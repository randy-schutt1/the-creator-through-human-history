import Link from "next/link";
import { CalendarRange, KanbanSquare, Sun } from "lucide-react";
import { listAll } from "@/server/repositories";
import { videoReadiness } from "@/server/video-data";
import { PageHeader, EmptyState } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { TodayCard } from "@/components/studio/today-card";

export const dynamic = "force-dynamic";

const NOT_FILMED = ["Idea", "Researching", "Scripted", "Ready to Record"];

function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default async function StudioTodayPage() {
  const today = todayIso();
  const rows = await listAll("videos");

  const dueToday = rows.filter((r) => String(r.recordDate ?? "").slice(0, 10) === today);
  const overdue = rows.filter((r) => {
    const rd = String(r.recordDate ?? "").slice(0, 10);
    return rd && rd < today && NOT_FILMED.includes(String(r.stage ?? "Idea"));
  });

  const [dueReady, overdueReady] = await Promise.all([
    Promise.all(dueToday.map(async (v) => ({ v, readiness: await videoReadiness(v) }))),
    Promise.all(overdue.map(async (v) => ({ v, readiness: await videoReadiness(v) }))),
  ]);

  const nothing = dueReady.length === 0 && overdueReady.length === 0;

  return (
    <>
      <PageHeader title="Today" description={`Your recording day — ${today}.`}>
        <Button asChild variant="outline" size="sm"><Link href="/studio/calendar"><CalendarRange className="h-4 w-4" /> Calendar</Link></Button>
        <Button asChild variant="outline" size="sm"><Link href="/studio/pipeline"><KanbanSquare className="h-4 w-4" /> Pipeline</Link></Button>
      </PageHeader>

      {nothing ? (
        <EmptyState
          icon={Sun}
          title="Nothing scheduled to record today"
          description="Open the calendar to schedule a record date, or the pipeline to move work forward."
          action={
            <Button asChild variant="teal"><Link href="/studio/calendar"><CalendarRange className="h-4 w-4" /> Open calendar</Link></Button>
          }
        />
      ) : (
        <div className="space-y-8">
          {overdueReady.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-semibold text-blocked">Overdue ({overdueReady.length})</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {overdueReady.map(({ v, readiness }) => (
                  <TodayCard key={v.id} video={v} readiness={readiness} overdue />
                ))}
              </div>
            </section>
          )}
          <section className="space-y-3">
            <h2 className="text-sm font-semibold">Recording today ({dueReady.length})</h2>
            {dueReady.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing scheduled for today.</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {dueReady.map(({ v, readiness }) => (
                  <TodayCard key={v.id} video={v} readiness={readiness} />
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </>
  );
}
