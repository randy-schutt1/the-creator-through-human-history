import * as XLSX from "xlsx";
import { getDb } from "@/server/db";
import { TABLES, type ModuleKey } from "@/server/schema";

export const dynamic = "force-dynamic";

/* eslint-disable @typescript-eslint/no-explicit-any */
export async function GET() {
  const db = getDb();
  const wb = XLSX.utils.book_new();
  for (const m of Object.keys(TABLES) as ModuleKey[]) {
    const rows = (await db.select().from(TABLES[m] as any)) as any[];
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
