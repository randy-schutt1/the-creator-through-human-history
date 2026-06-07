import { DetailPage } from "@/components/module/detail-page";
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DetailPage module="religionsCultures" id={id} />;
}
