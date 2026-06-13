import type { DashboardData } from "@/components/dashboard/dashboard-view";
import {
  listAll, countRows, countByColumn,
} from "@/server/repositories";

type Row = Record<string, unknown>;

const DONE = /complete|published|done|archived/i;

export async function loadDashboard(): Promise<DashboardData> {
  const [
    topics, sources, research, claims, roadmapRows, videos,
    notes, quran,
  ] = await Promise.all([
    listAll("topics"),
    countRows("sources"),
    listAll("researchQueue"),
    listAll("claims"),
    listAll("roadmap"),
    listAll("videos"),
    listAll("sourceNotes"),
    listAll("quranIndex"),
  ]);

  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const recordingToday = videos.filter((v) => String(v.recordDate ?? "").slice(0, 10) === today).length;

  // Roadmap progress: highest completed week, else 1.
  const completedWeeks = roadmapRows
    .filter((r) => DONE.test(String(r.status ?? "")))
    .map((r) => Number(r.week ?? 0));
  const currentWeek = (completedWeeks.length ? Math.max(...completedWeeks) : 0) + 1;
  const total = roadmapRows.length || 104;
  const currentRoadmap =
    roadmapRows.find((r) => Number(r.week) === currentWeek) ?? roadmapRows[0];

  // Current focus: P0/P1 topic in active research, else first topic.
  const focusTopic =
    topics.find(
      (t) =>
        /p0/i.test(String(t.priority ?? "")) &&
        !DONE.test(String(t.researchStatus ?? ""))
    ) ??
    topics.find((t) => /p0|p1/i.test(String(t.priority ?? ""))) ??
    topics[0] ??
    null;

  const openResearch = research.filter(
    (r) => !/complete|deferred|archived/i.test(String(r.status ?? ""))
  ).length;
  const awaitingScholar =
    research.filter((r) => /awaiting scholar|scholar review/i.test(String(r.status ?? ""))).length +
    research.filter((r) => /^yes$/i.test(String(r.scholarQuestion ?? ""))).length;
  const blockedClaims = claims.filter((c) =>
    /block/i.test(String(c.scholarReviewStatus ?? ""))
  ).length;
  const reviewClaims = claims.filter((c) =>
    /review requested|not reviewed|requires scholar/i.test(
      String(c.scholarReviewStatus ?? c.sensitivity ?? "")
    )
  ).length;
  // Filmed but not yet posted: Recorded / Editing / Scheduled (spec §4.3).
  const readyToPublish = videos.filter((v) =>
    /recorded|editing|scheduled/i.test(String(v.stage ?? ""))
  ).length;

  // Recently updated, merged across modules.
  const recentSrc: { rows: Row[]; type: string; route: string; title: string }[] = [
    { rows: topics, type: "Topic", route: "/topics", title: "topic" },
    { rows: claims, type: "Claim", route: "/claims", title: "claim" },
    { rows: notes, type: "Note", route: "/notes", title: "summary" },
    { rows: quran, type: "Qur'an", route: "/quran", title: "surah" },
    { rows: research, type: "Research", route: "/research", title: "question" },
  ];
  const recent = recentSrc
    .flatMap((s) =>
      s.rows.map((r) => ({
        id: r.id as string,
        type: s.type,
        title: String(r[s.title] ?? r.externalId ?? "Untitled"),
        href: `${s.route}/${r.id}`,
        updatedAt: String(r.updatedAt ?? ""),
      }))
    )
    .sort((a, b) => (b.updatedAt > a.updatedAt ? 1 : -1))
    .slice(0, 7);

  const topicByPillar = await countByColumn("topics", "pillar");
  const contentByStatus = await countByColumn("videos", "stage");
  const researchByStatus = await countByColumn("researchQueue", "status");

  // Pipeline by video stage (ordered, Video Stage lookup order).
  const STAGES = [
    "Idea", "Researching", "Scripted", "Ready to Record", "Recorded",
    "Editing", "Scheduled", "Posted", "On Hold", "Canceled",
  ];
  const stageCounts = await countByColumn("videos", "stage");
  const stageMap = new Map(stageCounts.map((s) => [s.name, s.value]));
  const pipeline = STAGES
    .map((stage) => ({ stage, count: stageMap.get(stage) ?? 0 }))
    .filter((p, i) => p.count > 0 || i < 8);

  return {
    currentFocus: focusTopic
      ? {
          topic: String(focusTopic.topic ?? "Untitled"),
          pillar: String(focusTopic.pillar ?? ""),
          centralQuestion: String(focusTopic.centralQuestion ?? ""),
          nextAction: String(focusTopic.nextAction ?? "Pick the next study step."),
          topicId: focusTopic.id as string,
        }
      : null,
    roadmap: {
      currentWeek,
      total,
      phase: String(currentRoadmap?.phase ?? currentRoadmap?.primaryPillar ?? "Foundations"),
      weeklyTopic: String(currentRoadmap?.weeklyTopic ?? ""),
    },
    counts: {
      topics: topics.length,
      sources,
      openResearch,
      awaitingScholar,
      blockedClaims,
      reviewClaims,
      readyToPublish,
      recordingToday,
    },
    topicByPillar,
    contentByStatus,
    researchByStatus,
    recent,
    pipeline,
  };
}
