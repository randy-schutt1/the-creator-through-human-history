import { exportAllJson } from "@/server/backup/backup";

export const dynamic = "force-dynamic";

export async function GET() {
  const backup = await exportAllJson();
  const stamp = backup.exportedAt.slice(0, 19).replace(/[:T]/g, "-");
  return new Response(JSON.stringify(backup, null, 2), {
    headers: {
      "content-type": "application/json",
      "content-disposition": `attachment; filename="tcthh-backup-${stamp}.json"`,
    },
  });
}
