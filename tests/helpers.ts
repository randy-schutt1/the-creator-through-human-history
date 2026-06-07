import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import * as XLSX from "xlsx";
import { migrate } from "drizzle-orm/libsql/migrator";
import { getDb, resetDb } from "@/server/db";

export const KA_PATH = path.resolve(
  process.cwd(),
  "data/imports/The_Creator_Through_Human_History_Knowledge_Architecture.xlsx"
);

let counter = 0;

/**
 * Fresh migrated test DB on a unique temp file. Rebinds the client so no stale
 * file handle from the eagerly-initialised module-level db lingers.
 */
export async function freshDb() {
  resetDb();
  const file = path.join(
    os.tmpdir(),
    `tcthh-test-${process.pid}-${counter++}-${Math.floor(performance.now())}.db`
  );
  process.env.DATABASE_URL = "file:" + file;
  const db = getDb();
  await migrate(db, { migrationsFolder: "./drizzle" });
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
