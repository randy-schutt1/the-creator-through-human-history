import { FormPage } from "@/components/module/form-page";
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <FormPage module="religionsCultures" id={id} />;
}
