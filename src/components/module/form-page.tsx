import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import type { ModuleKey } from "@/server/schema";
import { moduleConfig } from "@/lib/modules";
import { getById } from "@/server/repositories";
import { loadFormOptions } from "@/server/module-data";
import { PageHeader } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { RecordForm } from "@/components/module/record-form";

export async function FormPage({
  module,
  id,
}: {
  module: ModuleKey;
  id?: string;
}) {
  const cfg = moduleConfig(module);
  if (!cfg) return notFound();
  const [options, record] = await Promise.all([
    loadFormOptions(cfg),
    id ? getById(module, id) : Promise.resolve(null),
  ]);
  if (id && !record) return notFound();

  return (
    <div className="mx-auto max-w-3xl">
      <Button asChild variant="ghost" size="sm" className="mb-2">
        <Link href={cfg.route}>
          <ChevronLeft className="h-4 w-4" /> {cfg.title}
        </Link>
      </Button>
      <PageHeader
        title={record ? `Edit ${cfg.singular.toLowerCase()}` : `New ${cfg.singular.toLowerCase()}`}
      />
      <RecordForm config={cfg} options={options} record={record} />
    </div>
  );
}
