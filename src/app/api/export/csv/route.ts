import JSZip from "jszip";
import { TABLES, type ModuleKey } from "@/server/schema";
import { moduleCsv } from "@/server/backup/backup";

export const dynamic = "force-dynamic";

export async function GET() {
  const zip = new JSZip();
  for (const m of Object.keys(TABLES) as ModuleKey[]) {
    const csv = await moduleCsv(m);
    if (csv) zip.file(`${m}.csv`, csv);
  }
  const buf = (await zip.generateAsync({ type: "arraybuffer" })) as ArrayBuffer;
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
  return new Response(buf, {
    headers: {
      "content-type": "application/zip",
      "content-disposition": `attachment; filename="tcthh-csv-${stamp}.zip"`,
    },
  });
}
