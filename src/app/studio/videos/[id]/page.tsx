import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getById, lookupValues } from "@/server/repositories";
import { resolveVideoReferences } from "@/server/video-data";
import { Button } from "@/components/ui/button";
import { ValueBadge } from "@/components/ui/badge";
import { DeleteButton } from "@/components/module/delete-button";
import { ContentReadiness } from "@/components/content-readiness";
import { VideoCard } from "@/components/studio/video-card";
import { AiDraftPanel } from "@/components/studio/ai-draft-panel";
import { isConfigured } from "@/server/ai/openrouter";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [video, references, stages, formats, priorities, aiConfigured] = await Promise.all([
    getById("videos", id),
    resolveVideoReferences(id),
    lookupValues("Video Stage"),
    lookupValues("Video Format"),
    lookupValues("Priority"),
    isConfigured(),
  ]);
  if (!video) return notFound();

  return (
    <>
      <div className="flex items-center justify-between">
        <Button asChild variant="ghost" size="sm" className="mb-2">
          <Link href="/studio/videos">
            <ChevronLeft className="h-4 w-4" /> Videos
          </Link>
        </Button>
        <div className="flex items-center gap-2">
          {video.externalId && (
            <span className="font-mono text-xs text-muted-foreground">{String(video.externalId)}</span>
          )}
          {video.scholarReview && <ValueBadge value={String(video.scholarReview)} />}
          <DeleteButton module="videos" id={id} redirectTo="/studio/videos" label="Video" />
        </div>
      </div>

      <VideoCard
        video={video}
        references={references}
        lookups={{ stages, formats, priorities }}
        aiPanel={<AiDraftPanel videoId={id} refCount={references.length} configured={aiConfigured} />}
        guardrails={
          <ContentReadiness
            topicId={video.topicId}
            seedLevel={video.historicalSeedLevel}
            hasCta={!!String(video.cta ?? "").trim()}
            scriptReady={!!String(video.script ?? "").trim()}
          />
        }
      />

      <p className="mt-6 text-xs text-muted-foreground">
        Created {formatDate(video.createdAt as string)} · Updated {formatDate(video.updatedAt as string)}
      </p>
    </>
  );
}
