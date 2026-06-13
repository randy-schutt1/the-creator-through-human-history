"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { ScriptTab } from "@/components/studio/script-tab";
import { ReferenceTab } from "@/components/studio/reference-tab";
import { updateVideoFields } from "@/server/video-actions";
import type { ResolvedReference } from "@/server/video-data";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Video = Record<string, any>;

export type CardLookups = { stages: string[]; formats: string[]; priorities: string[] };

export function VideoCard({
  video,
  references,
  guardrails,
  lookups,
  aiPanel,
  compact = false,
}: {
  video: Video;
  references: ResolvedReference[];
  guardrails: React.ReactNode;
  lookups: CardLookups;
  aiPanel?: React.ReactNode;
  compact?: boolean;
}) {
  const router = useRouter();

  const persist = async (patch: Video) => {
    const res = await updateVideoFields(video.id, patch);
    if (!res.ok) return toast.error(res.error ?? "Save failed");
    router.refresh();
  };

  return (
    <div className="space-y-5">
      <CardHeader video={video} lookups={lookups} persist={persist} compact={compact} />

      <Tabs defaultValue="script">
        <TabsList>
          <TabsTrigger value="script">Script</TabsTrigger>
          <TabsTrigger value="research" className="gap-1.5">
            Research
            {references.length > 0 && (
              <span className="rounded-full bg-muted px-1.5 text-[10px] tabular-nums text-muted-foreground">
                {references.length}
              </span>
            )}
          </TabsTrigger>
          {aiPanel && <TabsTrigger value="ai">AI draft</TabsTrigger>}
        </TabsList>

        <TabsContent value="script" className="pt-4">
          <ScriptTab video={video} />
        </TabsContent>
        <TabsContent value="research" className="pt-4">
          <ReferenceTab videoId={video.id} references={references} />
        </TabsContent>
        {aiPanel && <TabsContent value="ai" className="pt-4">{aiPanel}</TabsContent>}
      </Tabs>

      <div className="border-t pt-5">{guardrails}</div>
    </div>
  );
}

function CardHeader({
  video, lookups, persist, compact,
}: {
  video: Video;
  lookups: CardLookups;
  persist: (patch: Video) => void;
  compact: boolean;
}) {
  const [title, setTitle] = React.useState(String(video.title ?? ""));
  React.useEffect(() => setTitle(String(video.title ?? "")), [video.title]);

  const saveTitle = () => {
    const next = title.trim();
    if (next && next !== video.title) persist({ title: next });
  };

  return (
    <div className="space-y-4">
      <Input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onBlur={saveTitle}
        onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
        placeholder="Untitled video"
        className={compact ? "text-lg font-semibold" : "h-auto border-0 bg-transparent px-0 text-2xl font-semibold focus-visible:ring-0"}
      />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <Pick label="Format" value={video.format} options={lookups.formats} onChange={(v) => persist({ format: v })} />
        <Pick label="Stage" value={video.stage} options={lookups.stages} onChange={(v) => persist({ stage: v })} />
        <Pick label="Priority" value={video.priority} options={lookups.priorities} onChange={(v) => persist({ priority: v })} />
        <DateField label="Record date" value={video.recordDate} onChange={(v) => persist({ recordDate: v })} />
        <DateField label="Publish date" value={video.publishDate} onChange={(v) => persist({ publishDate: v })} />
      </div>
    </div>
  );
}

function Pick({ label, value, options, onChange }: { label: string; value?: string | null; options: string[]; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <Select value={value || "__none__"} onValueChange={(v) => onChange(v === "__none__" ? "" : v)}>
        <SelectTrigger className="h-9"><SelectValue placeholder="—" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="__none__">— None —</SelectItem>
          {options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}

function DateField({ label, value, onChange }: { label: string; value?: string | null; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <Input type="date" value={String(value ?? "").slice(0, 10)} onChange={(e) => onChange(e.target.value)} className="h-9" />
    </div>
  );
}
/* eslint-enable @typescript-eslint/no-explicit-any */
