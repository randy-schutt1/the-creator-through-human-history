import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Pencil, ArrowRight } from "lucide-react";
import {
  getById, listWhere, listWhereJsonContains, getManyByIds,
} from "@/server/repositories";
import { PageHeader, Field, NoticeBox } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { Badge, ValueBadge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { DeleteButton } from "@/components/module/delete-button";
import { RelatedList } from "@/components/related-list";
import { seedExceedsLight } from "@/lib/lookups";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function TopicDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const topic = await getById("topics", id);
  if (!topic) return notFound();

  const [quran, hadith, notes, timeline, claims, research, ideas, shorts, longform, entities] =
    await Promise.all([
      listWhere("quranIndex", "topicId", id),
      listWhere("hadithIndex", "topicId", id),
      listWhere("sourceNotes", "topicId", id),
      listWhere("timeline", "topicId", id),
      listWhere("claims", "topicId", id),
      listWhere("researchQueue", "topicId", id),
      listWhere("contentIdeas", "topicId", id),
      listWhere("shorts", "topicId", id),
      listWhere("longform", "topicId", id),
      listWhereJsonContains("entities", "relatedTopicIds", id),
    ]);

  // Sources linked through this topic's notes.
  const sourceIds = [...new Set(notes.map((n) => n.sourceId).filter(Boolean))] as string[];
  const sources = await getManyByIds("sources", sourceIds);

  const tab = (label: string, n: number) => (
    <TabsTrigger value={label.toLowerCase()} className="gap-1.5">
      {label}
      {n > 0 && (
        <span className="rounded-full bg-muted px-1.5 text-[10px] tabular-nums text-muted-foreground">
          {n}
        </span>
      )}
    </TabsTrigger>
  );

  const blockedClaims = claims.filter((c) =>
    /block/i.test(String(c.scholarReviewStatus ?? ""))
  ).length;

  return (
    <>
      <Button asChild variant="ghost" size="sm" className="mb-2">
        <Link href="/topics">
          <ChevronLeft className="h-4 w-4" /> Topics
        </Link>
      </Button>
      <PageHeader title={String(topic.topic ?? "Topic")} description={String(topic.subtopic ?? "")}>
        <Button asChild variant="outline" size="sm">
          <Link href={`/topics/${id}/edit`}>
            <Pencil className="h-4 w-4" /> Edit
          </Link>
        </Button>
        <DeleteButton module="topics" id={id} redirectTo="/topics" label="Topic" />
      </PageHeader>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {topic.pillar ? <ValueBadge value={String(topic.pillar)} /> : null}
        {topic.priority ? <ValueBadge value={String(topic.priority)} /> : null}
        {topic.researchStatus ? <ValueBadge value={String(topic.researchStatus)} /> : null}
        {topic.sensitivity ? <ValueBadge value={String(topic.sensitivity)} /> : null}
        {topic.historicalSeedLevel ? (
          <Badge tone={seedExceedsLight(String(topic.historicalSeedLevel)) ? "review" : "neutral"}>
            Seed: {String(topic.historicalSeedLevel)}
          </Badge>
        ) : null}
        {topic.externalId ? (
          <span className="ml-auto font-mono text-xs text-muted-foreground">
            {String(topic.externalId)}
          </span>
        ) : null}
      </div>

      {blockedClaims > 0 && (
        <div className="mb-4">
          <NoticeBox tone="blocked">
            {blockedClaims} claim{blockedClaims > 1 ? "s" : ""} on this topic{" "}
            {blockedClaims > 1 ? "are" : "is"} blocked from publication. Review before producing
            content.
          </NoticeBox>
        </div>
      )}

      <Tabs defaultValue="overview">
        <TabsList className="flex w-full flex-wrap justify-start">
          {tab("Overview", 0)}
          {tab("Qur'an", quran.length)}
          {tab("Hadith", hadith.length)}
          {tab("Sources", sources.length)}
          {tab("Notes", notes.length)}
          {tab("Timeline", timeline.length)}
          {tab("Claims", claims.length)}
          {tab("Research", research.length)}
          {tab("Content", ideas.length + shorts.length + longform.length)}
          {tab("Entities", entities.length)}
        </TabsList>

        <TabsContent value="overview">
          <Card>
            <CardContent className="pt-6">
              <dl className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
                <Field label="Central question" className="sm:col-span-2">
                  <span className="text-base">{String(topic.centralQuestion ?? "—")}</span>
                </Field>
                <Field label="Learning objective" className="sm:col-span-2">
                  <span className="whitespace-pre-wrap">{String(topic.learningObjective ?? "—")}</span>
                </Field>
                <Field label="Qur'an anchor">{String(topic.quranAnchor ?? "—")}</Field>
                <Field label="Hadith anchor">{String(topic.hadithAnchor ?? "—")}</Field>
                <Field label="Historical seed" className="sm:col-span-2">
                  <span className="whitespace-pre-wrap">{String(topic.historicalSeed ?? "—")}</span>
                </Field>
                <Field label="Next action" className="sm:col-span-2">
                  <div className="flex items-start gap-2 rounded-lg border border-teal/20 bg-teal-soft/40 px-3 py-2">
                    <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                    <span>{String(topic.nextAction ?? "—")}</span>
                  </div>
                </Field>
                {topic.notes ? (
                  <Field label="Notes" className="sm:col-span-2">
                    <span className="whitespace-pre-wrap">{String(topic.notes)}</span>
                  </Field>
                ) : null}
              </dl>
              <p className="mt-5 text-xs text-muted-foreground">
                Updated {formatDate(topic.updatedAt as string)}
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="qur'an">
          <RelatedList route="/quran" rows={quran} titleField="surah" subtitleField="ayahRange"
            badgeFields={["pillar", "tafsirReviewed"]} emptyTitle="No Qur'an anchors yet"
            emptyDescription="Add ayah-level anchors for this topic." />
        </TabsContent>
        <TabsContent value="hadith">
          <RelatedList route="/hadith" rows={hadith} titleField="reference" subtitleField="collection"
            badgeFields={["gradingOrStatus"]} emptyTitle="No hadith anchors yet" />
        </TabsContent>
        <TabsContent value="sources">
          <RelatedList route="/sources" rows={sources} titleField="title" subtitleField="authorOrCollection"
            badgeFields={["sourceType"]} emptyTitle="No sources linked"
            emptyDescription="Sources appear here when notes on this topic cite them." />
        </TabsContent>
        <TabsContent value="notes">
          <RelatedList route="/notes" rows={notes} titleField="summary"
            badgeFields={["confidence", "noteType"]} emptyTitle="No notes yet" />
        </TabsContent>
        <TabsContent value="timeline">
          <RelatedList route="/timeline" rows={timeline} titleField="eventOrEra" subtitleField="periodOrApproximation"
            badgeFields={["confidence"]} emptyTitle="No timeline events linked" />
        </TabsContent>
        <TabsContent value="claims">
          <RelatedList route="/claims" rows={claims} titleField="claim"
            badgeFields={["confidence", "scholarReviewStatus"]} emptyTitle="No claims yet"
            emptyDescription="Register a claim to govern public wording for this topic." />
        </TabsContent>
        <TabsContent value="research">
          <RelatedList route="/research" rows={research} titleField="question"
            badgeFields={["priority", "status"]} emptyTitle="No open research" />
        </TabsContent>
        <TabsContent value="content">
          <div className="space-y-4">
            <RelatedList route="/ideas" rows={ideas} titleField="workingTitle"
              badgeFields={["contentStatus"]} emptyTitle="No content ideas" />
            <RelatedList route="/shorts" rows={shorts} titleField="title"
              badgeFields={["scriptStatus"]} emptyTitle="No shorts" />
            <RelatedList route="/longform" rows={longform} titleField="workingTitle"
              badgeFields={["outlineStatus"]} emptyTitle="No long-form" />
          </div>
        </TabsContent>
        <TabsContent value="entities">
          <RelatedList route="/entities" rows={entities} titleField="name" subtitleField="entityType"
            badgeFields={["sensitivity"]} emptyTitle="No related entities" />
        </TabsContent>
      </Tabs>
    </>
  );
}
