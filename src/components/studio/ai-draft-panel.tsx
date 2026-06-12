"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Sparkles, Loader2, FileDown, Trash2, ShieldAlert, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NoticeBox } from "@/components/ui/misc";
import { MarkdownLite } from "@/components/studio/markdown-lite";
import { draftScript, insertDraft } from "@/server/ai/script-draft";

export function AiDraftPanel({
  videoId, refCount, configured,
}: {
  videoId: string;
  refCount: number;
  configured: boolean;
}) {
  const router = useRouter();
  const [draft, setDraft] = React.useState<string | null>(null);
  const [drafting, setDrafting] = React.useState(false);
  const [inserting, setInserting] = React.useState(false);

  const canDraft = configured && refCount > 0;

  const run = async () => {
    setDrafting(true);
    const res = await draftScript(videoId);
    setDrafting(false);
    if (!res.ok) return toast.error(res.error ?? "Draft failed");
    setDraft(res.draft ?? "");
  };

  const insert = async () => {
    if (!draft) return;
    setInserting(true);
    const res = await insertDraft(videoId, draft);
    setInserting(false);
    if (!res.ok) return toast.error(res.error ?? "Could not insert");
    toast.success("Inserted — review and edit in the Script tab");
    setDraft(null);
    router.refresh();
  };

  return (
    <div className="space-y-4">
      <NoticeBox tone="review">
        <span className="flex items-start gap-2">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            <strong>AI draft — verify before use.</strong> The draft is built only from your
            attached references and may still contain errors. Never publish without checking every
            Qur&apos;an reference, hadith, and claim. Points marked <code>[VERIFY]</code> need your review.
          </span>
        </span>
      </NoticeBox>

      {!configured ? (
        <NoticeBox tone="teal">
          <span className="flex items-center gap-2">
            <Info className="h-4 w-4 shrink-0" />
            Add an OpenRouter key in{" "}
            <Link href="/settings/ai" className="text-teal hover:underline">Settings → AI Models</Link>{" "}
            to enable drafting.
          </span>
        </NoticeBox>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" variant="teal" onClick={run} disabled={!canDraft || drafting}>
            {drafting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {draft ? "Redraft" : "Draft script"}
          </Button>
          {refCount === 0 && (
            <span className="text-xs text-muted-foreground">
              Attach at least one reference in the Research tab first.
            </span>
          )}
          {refCount > 0 && (
            <span className="text-xs text-muted-foreground">
              Using {refCount} attached reference{refCount === 1 ? "" : "s"}.
            </span>
          )}
        </div>
      )}

      {draft !== null && (
        <div className="space-y-3">
          <div className="rounded-md border bg-card p-4">
            <MarkdownLite text={draft} />
          </div>
          <div className="flex items-center gap-2">
            <Button type="button" variant="teal" onClick={insert} disabled={inserting}>
              {inserting ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />}
              Insert into script
            </Button>
            <Button type="button" variant="ghost" onClick={() => setDraft(null)}>
              <Trash2 className="h-4 w-4" /> Discard
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Insert appends the draft below your current script — nothing is overwritten or published.
          </p>
        </div>
      )}
    </div>
  );
}
