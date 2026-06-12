import { DetailPage } from "@/components/module/detail-page";
import { ContentReadiness } from "@/components/content-readiness";
import { getById } from "@/server/repositories";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const video = await getById("videos", id);
  return (
    <DetailPage
      module="videos"
      id={id}
      extra={
        video ? (
          <ContentReadiness
            topicId={video.topicId}
            seedLevel={video.historicalSeedLevel}
            hasCta={!!video.cta}
            scriptReady={!!String(video.script ?? "").trim()}
          />
        ) : null
      }
    />
  );
}
