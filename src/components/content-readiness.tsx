import { Check, X, AlertTriangle, Minus } from "lucide-react";
import { listWhere, getById } from "@/server/repositories";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NoticeBox } from "@/components/ui/misc";
import { seedExceedsLight } from "@/lib/lookups";
import { cn } from "@/lib/utils";

type State = "pass" | "warn" | "fail" | "na";
type Item = { label: string; state: State; detail?: string };

function yes(v: unknown) {
  return /^yes$/i.test(String(v ?? ""));
}

/**
 * Production-readiness checklist + claims guardrails for a content item.
 * Encourages disciplined publishing — never implies "ready" just because a row exists.
 */
export async function ContentReadiness({
  topicId,
  seedLevel,
  hasCta,
  scriptReady,
}: {
  topicId?: string | null;
  seedLevel?: string | null;
  hasCta?: boolean;
  scriptReady?: boolean;
}) {
  if (!topicId) {
    return (
      <NoticeBox tone="review">
        No topic linked yet. Link a topic to evaluate production readiness and claims risk.
      </NoticeBox>
    );
  }

  const [topic, quran, hadith, notes, claims] = await Promise.all([
    getById("topics", topicId),
    listWhere("quranIndex", "topicId", topicId),
    listWhere("hadithIndex", "topicId", topicId),
    listWhere("sourceNotes", "topicId", topicId),
    listWhere("claims", "topicId", topicId),
  ]);

  const blocked = claims.filter((c) => /block/i.test(String(c.scholarReviewStatus ?? "")));
  const unreviewedSensitive = claims.filter(
    (c) =>
      /high|requires scholar/i.test(String(c.sensitivity ?? "")) &&
      !/approved|reviewed with notes/i.test(String(c.scholarReviewStatus ?? ""))
  );
  const tafsirReviewed = quran.some((q) => yes(q.tafsirReviewed));
  const topicUnderstood = /approved|published/i.test(String(topic?.researchStatus ?? ""));
  const seedTooHigh = seedExceedsLight(seedLevel ?? (topic?.historicalSeedLevel as string));

  const items: Item[] = [
    {
      label: "Topic understood",
      state: topicUnderstood ? "pass" : "warn",
      detail: topicUnderstood ? undefined : `Research status: ${topic?.researchStatus ?? "—"}`,
    },
    {
      label: "Qur'an anchors reviewed",
      state: quran.length === 0 ? "warn" : tafsirReviewed ? "pass" : "warn",
      detail:
        quran.length === 0
          ? "No Qur'an anchors linked to this topic."
          : tafsirReviewed
            ? undefined
            : "No anchor marked tafsir-reviewed.",
    },
    {
      label: "Hadith anchors reviewed where relevant",
      state: hadith.length === 0 ? "na" : "pass",
    },
    {
      label: "Sources linked",
      state: notes.length === 0 ? "fail" : "pass",
      detail: notes.length === 0 ? "No source notes on this topic." : `${notes.length} note(s).`,
    },
    {
      label: "Claims checked",
      state: blocked.length ? "fail" : unreviewedSensitive.length ? "warn" : "pass",
      detail: blocked.length
        ? `${blocked.length} blocked claim(s).`
        : unreviewedSensitive.length
          ? `${unreviewedSensitive.length} sensitive claim(s) await review.`
          : undefined,
    },
    {
      label: "Historical language appropriately cautious",
      state: seedTooHigh ? "warn" : "pass",
      detail: seedTooHigh ? "Seed level exceeds Light during the foundational phase." : undefined,
    },
    {
      label: "Scholar review completed if required",
      state: unreviewedSensitive.length ? "fail" : "pass",
    },
    { label: "CTA appropriate", state: hasCta ? "pass" : "warn" },
    { label: "Script ready", state: scriptReady ? "pass" : "warn" },
  ];

  return (
    <div className="space-y-4">
      {blocked.length > 0 && (
        <NoticeBox tone="blocked">
          This topic has {blocked.length} claim{blocked.length > 1 ? "s" : ""} blocked from
          publication. Do not publish this content until resolved.
        </NoticeBox>
      )}
      {blocked.length === 0 && unreviewedSensitive.length > 0 && (
        <NoticeBox tone="review">
          {unreviewedSensitive.length} sensitive claim{unreviewedSensitive.length > 1 ? "s" : ""} on
          this topic still await scholar review. Keep wording cautious.
        </NoticeBox>
      )}
      {seedTooHigh && (
        <NoticeBox tone="gold">
          Historical-seed level is above &ldquo;Light&rdquo;. During the foundational phase, prefer
          simple foundational teaching before deep comparison.
        </NoticeBox>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Production readiness</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {items.map((it) => (
              <li key={it.label} className="flex items-start gap-2.5 text-sm">
                <StateIcon state={it.state} />
                <div>
                  <span className={cn(it.state === "na" && "text-muted-foreground")}>
                    {it.label}
                  </span>
                  {it.detail && (
                    <span className="block text-xs text-muted-foreground">{it.detail}</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

function StateIcon({ state }: { state: State }) {
  const map = {
    pass: { Icon: Check, cls: "text-verified" },
    warn: { Icon: AlertTriangle, cls: "text-review" },
    fail: { Icon: X, cls: "text-blocked" },
    na: { Icon: Minus, cls: "text-muted-foreground" },
  }[state];
  return <map.Icon className={cn("mt-0.5 h-4 w-4 shrink-0", map.cls)} />;
}
