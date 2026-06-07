/**
 * Import the workbook(s) into the local database.
 *
 *   pnpm import:workbook              # import Knowledge Architecture + Version 3
 *   pnpm import:workbook:dry-run      # validate only, no writes
 *   pnpm import:workbook -- --no-v3   # KA only
 *   pnpm import:workbook -- --v3-only # V3 only
 *   pnpm import:workbook -- <path>    # custom KA workbook path
 */
import "./load-env.ts";
import path from "node:path";
import fs from "node:fs";
import { importWorkbook } from "@/server/import/importer";
import { importV3Workbook } from "@/server/import/v3";
import { printReport } from "@/server/import/print-report";
import { closeDb } from "@/server/db";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const noV3 = args.includes("--no-v3");
const v3Only = args.includes("--v3-only");
const customPath = args.find((a) => !a.startsWith("--"));

const KA =
  customPath ??
  process.env.KNOWLEDGE_WORKBOOK_PATH ??
  "./data/imports/The_Creator_Through_Human_History_Knowledge_Architecture.xlsx";
const V3 =
  process.env.V3_WORKBOOK_PATH ??
  "./data/imports/The_Creator_Through_Human_History_Version3_Master_Architecture.xlsx";

async function main() {
  if (!v3Only) {
    const p = path.resolve(process.cwd(), KA);
    if (!fs.existsSync(p)) throw new Error(`Workbook not found: ${p}`);
    printReport(await importWorkbook(p, { dryRun }));
  }
  if (!noV3) {
    const p = path.resolve(process.cwd(), V3);
    if (fs.existsSync(p)) printReport(await importV3Workbook(p, { dryRun }));
    else console.warn(`(Version 3 workbook not found at ${p} — skipped)`);
  }
}

main().then(closeDb).catch((e) => {
  console.error("Import failed:", e);
  process.exit(1);
});
