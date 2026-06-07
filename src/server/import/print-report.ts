import type { ImportReport } from "@/server/import/importer";

/** Pretty-print an import report to the console. */
export function printReport(report: ImportReport): void {
  const tag = report.dryRun ? "[DRY-RUN] " : "";
  console.log(`\n${tag}Import report — ${report.fileName}`);
  console.log("─".repeat(72));
  const pad = (s: string, n: number) => s.padEnd(n);
  console.log(
    pad("Sheet", 24) + pad("Imp", 6) + pad("Upd", 6) + pad("Skip", 6) +
    pad("Fail", 6) + "Notes"
  );
  for (const s of report.sheets) {
    const flags: string[] = [];
    if (s.missingHeaders.length) flags.push(`missing:${s.missingHeaders.length}`);
    if (s.unknownColumns.length) flags.push(`unknown:[${s.unknownColumns.join(",")}]`);
    if (s.unresolvedRefs.length) flags.push(`unresolved:${s.unresolvedRefs.length}`);
    if (s.notes.length) flags.push(s.notes[0]);
    console.log(
      pad(s.sheet, 24) +
        pad(String(s.imported), 6) +
        pad(String(s.updated), 6) +
        pad(String(s.skipped), 6) +
        pad(String(s.failed), 6) +
        flags.join(" · ")
    );
  }
  console.log("─".repeat(72));
  const t = report.totals;
  console.log(
    `TOTAL  imported=${t.imported}  updated=${t.updated}  skipped=${t.skipped}  failed=${t.failed}`
  );
  if (report.unrecognizedSheets.length) {
    console.log(`Unrecognized sheets (ignored): ${report.unrecognizedSheets.join(", ")}`);
  }
  console.log("");
}
