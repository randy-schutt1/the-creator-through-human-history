import { DashboardView, type DashboardData } from "@/components/dashboard/dashboard-view";
import { PageHeader } from "@/components/ui/misc";

// Phase 1: static fixture data so the visual direction can be reviewed before the
// database exists. Phase 3 replaces this with repository queries (same shape).
const FIXTURE: DashboardData = {
  currentFocus: {
    topic: "Who is Allah?",
    arabic: "مَن هو الله؟",
    pillar: "Tawhid",
    centralQuestion:
      "Who is Allah, and how does revelation establish His Lordship and exclusive right to worship?",
    nextAction: "Collect primary ayat on Rububiyyah and review one tafsir source.",
    topicId: "TOP-001",
  },
  roadmap: { currentWeek: 3, total: 104, phase: "Foundations", weeklyTopic: "Uloohiyyah" },
  counts: {
    topics: 42,
    sources: 9,
    openResearch: 7,
    awaitingScholar: 2,
    blockedClaims: 1,
    reviewClaims: 3,
    readyToPublish: 4,
  },
  topicByPillar: [
    { name: "Tawhid", value: 12 },
    { name: "Prophets", value: 7 },
    { name: "Revelation", value: 6 },
    { name: "Afterlife", value: 5 },
    { name: "Destiny", value: 4 },
    { name: "Human Purpose", value: 4 },
    { name: "Angels", value: 2 },
    { name: "Comparative Lens", value: 2 },
  ],
  contentByStatus: [
    { name: "Idea", value: 18 },
    { name: "Researching", value: 9 },
    { name: "Drafting", value: 4 },
    { name: "Recorded", value: 2 },
    { name: "Scheduled", value: 3 },
    { name: "Published", value: 6 },
  ],
  researchByStatus: [
    { name: "Inbox", value: 5 },
    { name: "Planned", value: 4 },
    { name: "In Research", value: 7 },
    { name: "Scholar Review", value: 2 },
    { name: "Published", value: 3 },
  ],
  recent: [
    { id: "1", type: "Topic", title: "Rububiyyah — creation and provision", href: "/topics", updatedAt: new Date(Date.now() - 3600e3).toISOString() },
    { id: "2", type: "Claim", title: "The fitrah inclines every person toward recognizing one Creator", href: "/claims", updatedAt: new Date(Date.now() - 2 * 86400e3).toISOString() },
    { id: "3", type: "Source", title: "Kitab at-Tawhid — Muhammad ibn Abd al-Wahhab", href: "/sources", updatedAt: new Date(Date.now() - 4 * 86400e3).toISOString() },
    { id: "4", type: "Qur'an", title: "Surah Al-Fatihah 1:1–7 — Lordship & worship", href: "/quran", updatedAt: new Date(Date.now() - 5 * 86400e3).toISOString() },
  ],
  pipeline: [
    { stage: "Idea", count: 18 },
    { stage: "Researching", count: 9 },
    { stage: "Scripted", count: 4 },
    { stage: "Recorded", count: 2 },
    { stage: "Editing", count: 1 },
    { stage: "Scheduled", count: 3 },
    { stage: "Published", count: 6 },
  ],
};

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Dashboard"
        description="A calm command center for studying the Creator, governing claims, and turning verified understanding into teaching."
      />
      <DashboardView data={FIXTURE} />
    </>
  );
}
