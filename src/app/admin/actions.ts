"use server";

import path from "node:path";
import fs from "node:fs";
import { revalidatePath } from "next/cache";
import { importWorkbook } from "@/server/import/importer";
import { importV3Workbook } from "@/server/import/v3";
import type { ImportReport } from "@/server/import/importer";
import { restoreFromJson, type JsonBackup } from "@/server/backup/backup";

function kaPath() {
  return path.resolve(
    process.cwd(),
    process.env.KNOWLEDGE_WORKBOOK_PATH ??
      "./data/imports/The_Creator_Through_Human_History_Knowledge_Architecture.xlsx"
  );
}
function v3Path() {
  return path.resolve(
    process.cwd(),
    process.env.V3_WORKBOOK_PATH ??
      "./data/imports/The_Creator_Through_Human_History_Version3_Master_Architecture.xlsx"
  );
}

export async function runImportAction(opts: {
  dryRun: boolean;
  includeV3: boolean;
}): Promise<{ ok: boolean; reports: ImportReport[]; error?: string }> {
  try {
    const reports: ImportReport[] = [];
    const ka = kaPath();
    if (!fs.existsSync(ka)) throw new Error(`Workbook not found: ${ka}`);
    reports.push(await importWorkbook(ka, { dryRun: opts.dryRun }));
    if (opts.includeV3) {
      const v3 = v3Path();
      if (fs.existsSync(v3)) reports.push(await importV3Workbook(v3, { dryRun: opts.dryRun }));
    }
    revalidatePath("/admin");
    revalidatePath("/");
    return { ok: true, reports };
  } catch (e) {
    return { ok: false, reports: [], error: (e as Error).message };
  }
}

export async function restoreAction(
  json: string
): Promise<{ ok: boolean; restored?: number; error?: string }> {
  try {
    const backup = JSON.parse(json) as JsonBackup;
    const { restored } = await restoreFromJson(backup);
    revalidatePath("/admin");
    revalidatePath("/");
    return { ok: true, restored };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}
