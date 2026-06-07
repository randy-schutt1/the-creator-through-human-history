import * as XLSX from "xlsx";
import { TABLES, type ModuleKey } from "@/server/schema";
import { tableRows } from "@/server/repositories";

export const dynamic = "force-dynamic";

export async function GET() {
  const wb = XLSX.utils.book_new();
  for (const m of Object.keys(TABLES) as ModuleKey[]) {
    const rows = await tableRows(m);
    const ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{}]);
    // Sheet names max 31 chars.
    XLSX.utils.book_append_sheet(wb, ws, m.slice(0, 31));
  }
  const buf = XLSX.write(wb, { type: "array", bookType: "xlsx" }) as ArrayBuffer;
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
  return new Response(buf, {
    headers: {
      "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "content-disposition": `attachment; filename="tcthh-backup-${stamp}.xlsx"`,
    },
  });
}
