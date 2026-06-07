import { DetailPage } from "@/components/module/detail-page";
import { ContentReadiness } from "@/components/content-readiness";
import { getById } from "@/server/repositories";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const idea = await getById("contentIdeas", id);
  return (
    <DetailPage
      module="contentIdeas"
      id={id}
      extra={
        idea ? (
          <ContentReadiness
            topicId={idea.topicId}
            seedLevel={idea.seedLevel}
            hasCta={!!idea.callToAction}
            scriptReady={/drafting|recorded|editing|scheduled|published/i.test(
              String(idea.contentStatus ?? "")
            )}
          />
        ) : null
      }
    />
  );
}
