import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Pencil, Ban, CheckCircle2, AlertTriangle, Quote } from "lucide-react";
import { getById, getManyByIds } from "@/server/repositories";
import { PageHeader, Field, NoticeBox } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { ValueBadge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DeleteButton } from "@/components/module/delete-button";
import { RelatedList } from "@/components/related-list";
import { isBlockingReview } from "@/lib/lookups";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ClaimDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const claim = await getById("claims", id);
  if (!claim) return notFound();

  let sourceIds: string[] = [];
  try {
    sourceIds = claim.sourceIds ? (JSON.parse(claim.sourceIds) as string[]) : [];
  } catch {
    sourceIds = [];
  }
  const [sources, topic] = await Promise.all([
    getManyByIds("sources", sourceIds),
    claim.topicId ? getById("topics", claim.topicId) : Promise.resolve(null),
  ]);

  const review = String(claim.scholarReviewStatus ?? "");
  const blocked = /block/i.test(review);
  const approved = /approved/i.test(review);
  const needsReview = isBlockingReview(review) && !blocked;

  return (
    <>
      <Button asChild variant="ghost" size="sm" className="mb-2">
        <Link href="/claims">
          <ChevronLeft className="h-4 w-4" /> Claims Register
        </Link>
      </Button>
      <PageHeader title="Claim" description={topic ? `Topic: ${topic.topic}` : undefined}>
        <Button asChild variant="outline" size="sm">
          <Link href={`/claims/${id}/edit`}>
            <Pencil className="h-4 w-4" /> Edit
          </Link>
        </Button>
        <DeleteButton module="claims" id={id} redirectTo="/claims" label="Claim" />
      </PageHeader>

      {/* Publication-readiness banner */}
      {blocked ? (
        <div className="mb-4">
          <NoticeBox tone="blocked">
            <span className="flex items-center gap-2 font-medium">
              <Ban className="h-4 w-4" /> Blocked from publication — do not publish content that
              relies on this claim.
            </span>
          </NoticeBox>
        </div>
      ) : needsReview ? (
        <div className="mb-4">
          <NoticeBox tone="review">
            <span className="flex items-center gap-2 font-medium">
              <AlertTriangle className="h-4 w-4" /> Awaiting scholar review — keep wording cautious
              until reviewed.
            </span>
          </NoticeBox>
        </div>
      ) : approved ? (
        <div className="mb-4">
          <NoticeBox tone="teal">
            <span className="flex items-center gap-2 font-medium">
              <CheckCircle2 className="h-4 w-4" /> Approved public wording — use the exact phrasing
              below.
            </span>
          </NoticeBox>
        </div>
      ) : null}

      <Card>
        <CardContent className="pt-6">
          <p className="text-pretty text-lg font-medium">{String(claim.claim)}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {claim.claimType ? <ValueBadge value={String(claim.claimType)} /> : null}
            {claim.confidence ? <ValueBadge value={String(claim.confidence)} /> : null}
            {claim.sensitivity ? <ValueBadge value={String(claim.sensitivity)} /> : null}
            {claim.scholarReviewStatus ? (
              <ValueBadge value={String(claim.scholarReviewStatus)} />
            ) : null}
          </div>
        </CardContent>
      </Card>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card className="border-verified/30">
          <CardHeader>
            <CardTitle className="text-verified">Allowed public wording</CardTitle>
          </CardHeader>
          <CardContent>
            {claim.allowedPublicWording ? (
              <p className="whitespace-pre-wrap text-sm">{String(claim.allowedPublicWording)}</p>
            ) : (
              <p className="text-sm text-muted-foreground">
                No approved wording yet. Do not state this publicly as fact until defined.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="border-blocked/40 bg-blocked-soft/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-1.5 text-blocked">
              <Ban className="h-3.5 w-3.5" /> Do NOT say
            </CardTitle>
          </CardHeader>
          <CardContent>
            {claim.doNotSay ? (
              <p className="whitespace-pre-wrap text-sm font-medium text-blocked">
                {String(claim.doNotSay)}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">No prohibited wording recorded.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardContent className="pt-6">
          <dl className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
            <Field label="Citation locators" className="sm:col-span-2">
              {claim.citationLocators ? (
                <span className="flex items-start gap-2">
                  <Quote className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="whitespace-pre-wrap">{String(claim.citationLocators)}</span>
                </span>
              ) : (
                "—"
              )}
            </Field>
            {claim.notes ? (
              <Field label="Notes" className="sm:col-span-2">
                <span className="whitespace-pre-wrap">{String(claim.notes)}</span>
              </Field>
            ) : null}
          </dl>
        </CardContent>
      </Card>

      <div className="mt-4">
        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Supporting sources
        </h3>
        <RelatedList
          route="/sources"
          rows={sources}
          titleField="title"
          subtitleField="authorOrCollection"
          badgeFields={["sourceType", "reviewed"]}
          emptyTitle="No sources linked"
          emptyDescription="Link sources that substantiate this claim."
        />
      </div>

      <p className="mt-4 text-xs text-muted-foreground">
        {claim.externalId ? `${claim.externalId} · ` : ""}Updated{" "}
        {formatDate(claim.updatedAt as string)}
      </p>
    </>
  );
}
