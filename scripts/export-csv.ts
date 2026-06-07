/**
 * Export one CSV per module to data/backups/csv-<timestamp>/.
 *   pnpm export:csv
 */
import "./load-env.ts";
import fs from "node:fs";
import path from "node:path";
import { TABLES, type ModuleKey } from "@/server/schema";
import { moduleCsv } from "@/server/backup/backup";
import { closeDb } from "@/server/db";

async function main() {
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
  const dir = path.resolve(
    process.cwd(),
    process.env.BACKUP_DIR ?? "./data/backups",
    `csv-${stamp}`
  );
  fs.mkdirSync(dir, { recursive: true });
  let files = 0;
  for (const m of Object.keys(TABLES) as ModuleKey[]) {
    const csv = await moduleCsv(m);
    if (!csv) continue;
    fs.writeFileSync(path.join(dir, `${m}.csv`), csv);
    files++;
  }
  console.log(`✓ Exported ${files} CSV files to ${dir}`);
}

main().then(closeDb).catch((e) => {
  console.error("CSV export failed:", e);
  process.exit(1);
});
