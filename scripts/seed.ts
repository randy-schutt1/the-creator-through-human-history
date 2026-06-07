/**
 * Seed the database from the workbooks, then add app-supplemental lookups that
 * the workbook doesn't carry (e.g. Scholar Review Status — build prompt §15).
 *
 *   pnpm db:seed
 */
import "./load-env.ts";
import path from "node:path";
import fs from "node:fs";
import { eq, and } from "drizzle-orm";
import { closeDb, getDb, newId, nowIso } from "@/server/db";
import { lookups } from "@/server/schema";
import { importWorkbook } from "@/server/import/importer";
import { importV3Workbook } from "@/server/import/v3";
import { printReport } from "@/server/import/print-report";
import { LOOKUP_SEED } from "@/lib/lookups";

const KA =
  process.env.KNOWLEDGE_WORKBOOK_PATH ??
  "./data/imports/The_Creator_Through_Human_History_Knowledge_Architecture.xlsx";
const V3 =
  process.env.V3_WORKBOOK_PATH ??
  "./data/imports/The_Creator_Through_Human_History_Version3_Master_Architecture.xlsx";

/** Lookup categories that the app supplies because the workbook lacks them. */
const SUPPLEMENTAL = ["Scholar Review Status"] as const;

async function ensureLookup(category: string, value: string, order: number) {
  const db = getDb();
  const found = await db
    .select()
    .from(lookups)
    .where(and(eq(lookups.category, category), eq(lookups.value, value)));
  if (found.length) return;
  await db.insert(lookups).values({
    id: newId(),
    category,
    value,
    sortOrder: order,
    active: 1,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  });
}

async function main() {
  const kaPath = path.resolve(process.cwd(), KA);
  if (!fs.existsSync(kaPath)) throw new Error(`Workbook not found: ${kaPath}`);
  console.log("Seeding from Knowledge Architecture workbook…");
  printReport(await importWorkbook(kaPath, { dryRun: false }));

  const v3Path = path.resolve(process.cwd(), V3);
  if (fs.existsSync(v3Path)) {
    console.log("Enriching from Version 3 Master Plan…");
    printReport(await importV3Workbook(v3Path, { dryRun: false }));
  }

  console.log("Adding supplemental lookups…");
  for (const cat of SUPPLEMENTAL) {
    const vals = LOOKUP_SEED[cat] ?? [];
    for (let i = 0; i < vals.length; i++) await ensureLookup(cat, vals[i], i);
  }
  console.log("✓ Seed complete.");
}

main().then(closeDb).catch((e) => {
  console.error("Seed failed:", e);
  process.exit(1);
});
