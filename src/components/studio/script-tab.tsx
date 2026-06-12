"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Save, Eye, Pencil, Presentation, X, Plus, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { InfoHint } from "@/components/ui/tooltip";
import { MarkdownLite } from "@/components/studio/markdown-lite";
import { updateVideoFields } from "@/server/video-actions";

/* eslint-disable @typescript-eslint/no-explicit-any */
export function ScriptTab({ video }: { video: Record<string, any> }) {
  const router = useRouter();
  const [script, setScript] = React.useState(video.script ?? "");
  const [hook, setHook] = React.useState(video.hook ?? "");
  const [cta, setCta] = React.useState(video.cta ?? "");
  const [recordingNotes, setRecordingNotes] = React.useState(video.recordingNotes ?? "");
  const [preview, setPreview] = React.useState(false);
  const [teleprompter, setTeleprompter] = React.useState(false);
  const [pending, setPending] = React.useState(false);

  const baseline = React.useRef({ script: video.script ?? "", hook: video.hook ?? "", cta: video.cta ?? "", recordingNotes: video.recordingNotes ?? "" });
  const dirty =
    script !== baseline.current.script || hook !== baseline.current.hook ||
    cta !== baseline.current.cta || recordingNotes !== baseline.current.recordingNotes;

  const save = async () => {
    setPending(true);
    const res = await updateVideoFields(video.id, { script, hook, cta, recordingNotes });
    setPending(false);
    if (!res.ok) return toast.error(res.error ?? "Save failed");
    baseline.current = { script, hook, cta, recordingNotes };
    toast.success("Script saved");
    router.refresh();
  };

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <Label className="flex items-center">Hook<InfoHint>The opening line that earns the next five seconds.</InfoHint></Label>
        <Textarea value={hook} onChange={(e) => setHook(e.target.value)} rows={2} placeholder="Open with the question or tension…" />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label className="flex items-center">Script<InfoHint>Markdown — # headings, - bullets, **bold**. This is the centerpiece.</InfoHint></Label>
          <div className="flex items-center gap-1">
            <Button type="button" variant="ghost" size="sm" onClick={() => setPreview((p) => !p)}>
              {preview ? <><Pencil className="h-3.5 w-3.5" /> Edit</> : <><Eye className="h-3.5 w-3.5" /> Preview</>}
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setTeleprompter(true)} disabled={!script.trim()}>
              <Presentation className="h-3.5 w-3.5" /> Teleprompter
            </Button>
          </div>
        </div>
        {preview ? (
          <div className="min-h-[300px] rounded-md border bg-card p-4 text-sm">
            <MarkdownLite text={script} />
          </div>
        ) : (
          <Textarea
            value={script}
            onChange={(e) => setScript(e.target.value)}
            rows={16}
            className="font-mono text-sm leading-relaxed"
            placeholder={"# Cold open\nAsk the question…\n\n## Body\n- Point one\n- Point two\n\n## Close\nCall to action."}
          />
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="flex items-center">Call to action<InfoHint>What you ask the viewer to do.</InfoHint></Label>
          <Textarea value={cta} onChange={(e) => setCta(e.target.value)} rows={2} />
        </div>
        <div className="space-y-1.5">
          <Label className="flex items-center">Recording notes<InfoHint>B-roll, visuals, setting.</InfoHint></Label>
          <Textarea value={recordingNotes} onChange={(e) => setRecordingNotes(e.target.value)} rows={2} />
        </div>
      </div>

      <div className="flex items-center gap-3 border-t pt-4">
        <Button type="button" variant="teal" onClick={save} disabled={pending || !dirty}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save script
        </Button>
        {dirty && <span className="text-xs text-muted-foreground">Unsaved changes</span>}
      </div>

      {teleprompter && <Teleprompter script={script} onClose={() => setTeleprompter(false)} />}
    </div>
  );
}

function Teleprompter({ script, onClose }: { script: string; onClose: () => void }) {
  const [size, setSize] = React.useState(2); // index into SIZES
  const SIZES = ["text-xl", "text-2xl", "text-3xl", "text-4xl", "text-5xl"];
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-background">
      <div className="flex items-center justify-between border-b px-4 py-2">
        <span className="text-sm font-medium text-muted-foreground">Teleprompter — scroll to read · Esc to exit</span>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => setSize((s) => Math.max(0, s - 1))}><Minus className="h-4 w-4" /></Button>
          <Button variant="ghost" size="icon" onClick={() => setSize((s) => Math.min(SIZES.length - 1, s + 1))}><Plus className="h-4 w-4" /></Button>
          <Button variant="ghost" size="icon" onClick={onClose}><X className="h-5 w-5" /></Button>
        </div>
      </div>
      <div className="mx-auto w-full max-w-3xl flex-1 overflow-y-auto px-6 py-10">
        <MarkdownLite text={script} className={`${SIZES[size]} space-y-6 leading-relaxed`} />
      </div>
    </div>
  );
}
