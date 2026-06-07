import { DetailPage } from "@/components/module/detail-page";
import { ContentReadiness } from "@/components/content-readiness";
import { getById } from "@/server/repositories";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const short = await getById("shorts", id);
  // CTA presence comes from the linked content idea, if any.
  const idea = short?.ideaId ? await getById("contentIdeas", short.ideaId) : null;
  return (
    <DetailPage
      module="shorts"
      id={id}
      extra={
        short ? (
          <ContentReadiness
            topicId={short.topicId}
            hasCta={!!idea?.callToAction}
            scriptReady={/scripted|ready to record|recorded|editing|ready to publish|published/i.test(
              String(short.scriptStatus ?? "")
            )}
          />
        ) : null
      }
    />
  );
}
