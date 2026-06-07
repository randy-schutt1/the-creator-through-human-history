/**
 * Write a full JSON backup snapshot to data/backups/.
 *   pnpm backup:json
 */
import "./load-env.ts";
import fs from "node:fs";
import path from "node:path";
import { exportAllJson } from "@/server/backup/backup";
import { closeDb } from "@/server/db";

async function main() {
  const backup = await exportAllJson();
  const dir = path.resolve(process.cwd(), process.env.BACKUP_DIR ?? "./data/backups");
  fs.mkdirSync(dir, { recursive: true });
  const stamp = backup.exportedAt.slice(0, 19).replace(/[:T]/g, "-");
  const file = path.join(dir, `tcthh-backup-${stamp}.json`);
  fs.writeFileSync(file, JSON.stringify(backup, null, 2));
  const rows = Object.values(backup.tables).reduce((n, t) => n + t.length, 0);
  console.log(`✓ Backup written: ${file} (${rows} rows across ${Object.keys(backup.tables).length} tables)`);
}

main().then(closeDb).catch((e) => {
  console.error("Backup failed:", e);
  process.exit(1);
});
