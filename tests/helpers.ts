import fs from "node:fs";
import path from "node:path";
import * as XLSX from "xlsx";
import { migrate } from "drizzle-orm/pglite/migrator";
import { getDb, resetDb } from "@/server/db";

export const KA_PATH = path.resolve(
  process.cwd(),
  "data/imports/The_Creator_Through_Human_History_Knowledge_Architecture.xlsx"
);

/**
 * Fresh migrated test DB on a brand-new in-memory PGlite instance (same Postgres
 * dialect as production, but offline). resetDb() ensures a clean instance.
 */
export async function freshDb() {
  resetDb();
  delete process.env.DATABASE_URL; // force the PGlite (in-memory) path
  const db = getDb();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await migrate(db as any, { migrationsFolder: "./drizzle" });
  return db;
}

/** Build an in-memory .xlsx buffer written to a temp file; returns its path. */
export function writeTempWorkbook(
  sheets: Record<string, (string | number | null)[][]>
): string {
  const wb = XLSX.utils.book_new();
  for (const [name, rows] of Object.entries(sheets)) {
    const ws = XLSX.utils.aoa_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, name);
  }
  const dir = path.resolve(process.cwd(), "data/tmp");
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `wb-${Math.floor(performance.now())}-${process.pid}.xlsx`);
  const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
  fs.writeFileSync(file, buf);
  return file;
}
