"use client";

import * as React from "react";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Kanban } from "@/components/kanban";
import { setVideoStage } from "@/server/video-actions";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;

export const STAGE_COLUMNS = [
  "Idea", "Researching", "Scripted", "Ready to Record", "Recorded",
  "Editing", "Scheduled", "Posted", "On Hold", "Canceled",
];

export function PipelineView({
  items, formats, priorities, pillars,
}: {
  items: Row[];
  formats: string[];
  priorities: string[];
  pillars: string[];
}) {
  const [format, setFormat] = React.useState("__all__");
  const [priority, setPriority] = React.useState("__all__");
  const [pillar, setPillar] = React.useState("__all__");

  const filtered = items.filter((r) =>
    (format === "__all__" || r.format === format) &&
    (priority === "__all__" || r.priority === priority) &&
    (pillar === "__all__" || r.pillar === pillar)
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Filter label="Format" value={format} options={formats} onChange={setFormat} />
        <Filter label="Priority" value={priority} options={priorities} onChange={setPriority} />
        <Filter label="Pillar" value={pillar} options={pillars} onChange={setPillar} />
        <span className="ml-auto text-xs text-muted-foreground">{filtered.length} of {items.length}</span>
      </div>
      <Kanban
        module="videos"
        statusField="stage"
        columns={STAGE_COLUMNS}
        items={filtered}
        titleField="title"
        route="/studio/videos"
        badgeFields={["format", "priority", "pillar"]}
        onMove={(id, stage) => setVideoStage(id, stage)}
      />
    </div>
  );
}

function Filter({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="h-8 w-auto gap-1.5 text-xs">
        <span className="text-muted-foreground">{label}:</span>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="__all__">All</SelectItem>
        {options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}
/* eslint-enable @typescript-eslint/no-explicit-any */
