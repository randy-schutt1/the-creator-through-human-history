"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight, Plus, Video as VideoIcon, X, CalendarClock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { setVideoDate, createVideo } from "@/server/video-actions";

export type CalVideo = {
  id: string; title: string; format: string | null; stage: string | null;
  recordDate: string | null; publishDate: string | null;
};

type Layer = "record" | "publish";
type DragItem = { id: string; from: Layer | "unscheduled" };

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(d.getDate() + n); return x; };
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const STAGE_ORDER = ["Idea", "Researching", "Scripted", "Ready to Record"];

export function CalendarView({ videos: initial }: { videos: CalVideo[] }) {
  const router = useRouter();
  const [videos, setVideos] = React.useState(initial);
  React.useEffect(() => setVideos(initial), [initial]);

  const today = React.useMemo(() => new Date(), []);
  const [cursor, setCursor] = React.useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [view, setView] = React.useState<"month" | "week">("month");
  const [showRecord, setShowRecord] = React.useState(true);
  const [showPublish, setShowPublish] = React.useState(true);
  const drag = React.useRef<DragItem | null>(null);
  const todayIso = iso(today);

  // Index videos by date per layer.
  const byDate = React.useMemo(() => {
    const rec = new Map<string, CalVideo[]>();
    const pub = new Map<string, CalVideo[]>();
    for (const v of videos) {
      if (v.recordDate) (rec.get(v.recordDate) ?? rec.set(v.recordDate, []).get(v.recordDate)!).push(v);
      if (v.publishDate) (pub.get(v.publishDate) ?? pub.set(v.publishDate, []).get(v.publishDate)!).push(v);
    }
    return { rec, pub };
  }, [videos]);

  const unscheduled = React.useMemo(
    () => videos.filter((v) => !v.recordDate && STAGE_ORDER.includes(String(v.stage ?? "Idea"))),
    [videos]
  );

  // Visible day range.
  const days = React.useMemo(() => {
    if (view === "week") {
      const start = addDays(cursor, -cursor.getDay());
      return Array.from({ length: 7 }, (_, i) => addDays(start, i));
    }
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const gridStart = addDays(first, -first.getDay());
    return Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
  }, [cursor, view]);

  const move = async (item: DragItem, dateStr: string) => {
    const layer: Layer = item.from === "publish" ? "publish" : "record";
    const field = layer === "publish" ? "publishDate" : "recordDate";
    const prev = videos;
    setVideos((vs) => vs.map((v) => (v.id === item.id ? { ...v, [field]: dateStr } : v)));
    const res = await setVideoDate(item.id, field, dateStr);
    if (!res.ok) { setVideos(prev); toast.error(res.error ?? "Could not reschedule"); return; }
    router.refresh();
  };

  const shift = (n: number) =>
    setCursor((c) => (view === "week" ? addDays(c, n * 7) : new Date(c.getFullYear(), c.getMonth() + n, 1)));

  const heading = view === "week"
    ? `Week of ${MONTHS[days[0].getMonth()]} ${days[0].getDate()}`
    : `${MONTHS[cursor.getMonth()]} ${cursor.getFullYear()}`;

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_260px]">
      <div className="space-y-3">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="icon" onClick={() => shift(-1)} aria-label="Previous"><ChevronLeft className="h-4 w-4" /></Button>
          <Button variant="outline" size="icon" onClick={() => shift(1)} aria-label="Next"><ChevronRight className="h-4 w-4" /></Button>
          <Button variant="ghost" size="sm" onClick={() => setCursor(new Date(today.getFullYear(), today.getMonth(), 1))}>Today</Button>
          <h2 className="ml-1 text-lg font-semibold">{heading}</h2>
          <div className="ml-auto flex items-center gap-1.5">
            <LayerToggle on={showRecord} color="teal" label="Record" onClick={() => setShowRecord((s) => !s)} />
            <LayerToggle on={showPublish} color="gold" label="Publish" onClick={() => setShowPublish((s) => !s)} />
            <div className="ml-2 flex rounded-md border p-0.5">
              {(["month", "week"] as const).map((v) => (
                <button key={v} onClick={() => setView(v)}
                  className={cn("rounded px-2 py-1 text-xs capitalize", view === v ? "bg-teal text-teal-foreground" : "text-muted-foreground hover:text-foreground")}>
                  {v}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Day-of-week header */}
        <div className="grid grid-cols-7 gap-px text-xs font-medium text-muted-foreground">
          {DOW.map((d) => <div key={d} className="px-2 py-1">{d}</div>)}
        </div>

        {/* Grid */}
        <div className={cn("grid grid-cols-7 gap-px rounded-lg bg-border", view === "week" && "min-h-[60vh]")}>
          {days.map((d) => {
            const ds = iso(d);
            const inMonth = view === "week" || d.getMonth() === cursor.getMonth();
            const rec = showRecord ? byDate.rec.get(ds) ?? [] : [];
            const pub = showPublish ? byDate.pub.get(ds) ?? [] : [];
            return (
              <DayCell
                key={ds}
                date={d}
                isToday={ds === todayIso}
                inMonth={inMonth}
                tall={view === "week"}
                record={rec}
                publish={pub}
                onDropItem={(item) => move(item, ds)}
                setDrag={(it) => (drag.current = it)}
                getDrag={() => drag.current}
                onQuickAdd={async (title, format, layer) => {
                  const res = await createVideo({ title, format, [layer === "publish" ? "publishDate" : "recordDate"]: ds });
                  if (!res.ok) return toast.error(res.error ?? "Could not add");
                  toast.success("Video added");
                  router.refresh();
                }}
              />
            );
          })}
        </div>
        <p className="text-xs text-muted-foreground">
          <span className="mr-3"><Dot color="teal" /> record date</span>
          <span><Dot color="gold" /> publish date</span> · drag a chip to reschedule
        </p>
      </div>

      {/* Unscheduled rail */}
      <UnscheduledRail items={unscheduled} setDrag={(it) => (drag.current = it)} />
    </div>
  );
}

function DayCell({
  date, isToday, inMonth, tall, record, publish, onDropItem, setDrag, getDrag, onQuickAdd,
}: {
  date: Date; isToday: boolean; inMonth: boolean; tall: boolean;
  record: CalVideo[]; publish: CalVideo[];
  onDropItem: (item: DragItem) => void;
  setDrag: (it: DragItem) => void; getDrag: () => DragItem | null;
  onQuickAdd: (title: string, format: string, layer: Layer) => void;
}) {
  const [over, setOver] = React.useState(false);
  const [adding, setAdding] = React.useState(false);

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); const it = getDrag(); if (it) onDropItem(it); }}
      className={cn(
        "group relative flex flex-col gap-1 bg-card p-1.5",
        tall ? "min-h-[14vh]" : "min-h-[92px]",
        !inMonth && "bg-muted/30 text-muted-foreground",
        over && "ring-2 ring-inset ring-teal"
      )}
    >
      <div className="flex items-center justify-between">
        <span className={cn("text-xs", isToday && "flex h-5 w-5 items-center justify-center rounded-full bg-teal text-teal-foreground")}>
          {date.getDate()}
        </span>
        <button onClick={() => setAdding(true)} className="opacity-0 transition-opacity group-hover:opacity-100" aria-label="Add video">
          <Plus className="h-3.5 w-3.5 text-muted-foreground hover:text-teal" />
        </button>
      </div>

      <div className="flex flex-col gap-1 overflow-hidden">
        {record.map((v) => <Chip key={`r-${v.id}`} v={v} layer="record" setDrag={setDrag} />)}
        {publish.map((v) => <Chip key={`p-${v.id}`} v={v} layer="publish" setDrag={setDrag} />)}
      </div>

      {adding && <QuickAdd onCancel={() => setAdding(false)} onAdd={(t, f, l) => { onQuickAdd(t, f, l); setAdding(false); }} />}
    </div>
  );
}

function Chip({ v, layer, setDrag }: { v: CalVideo; layer: Layer; setDrag: (it: DragItem) => void }) {
  return (
    <a
      href={`/studio/videos/${v.id}`}
      draggable
      onDragStart={() => setDrag({ id: v.id, from: layer })}
      title={`${v.title} — ${layer} date`}
      className={cn(
        "block cursor-grab truncate rounded px-1.5 py-0.5 text-[11px] leading-tight active:cursor-grabbing",
        layer === "record" ? "bg-teal/15 text-teal hover:bg-teal/25" : "bg-gold/15 text-gold hover:bg-gold/25"
      )}
    >
      {v.title}
    </a>
  );
}

function QuickAdd({ onAdd, onCancel }: { onAdd: (title: string, format: string, layer: Layer) => void; onCancel: () => void }) {
  const [title, setTitle] = React.useState("");
  const [format, setFormat] = React.useState("Short");
  const [layer, setLayer] = React.useState<Layer>("record");
  return (
    <div className="absolute inset-x-1 top-7 z-10 space-y-1 rounded-md border bg-popover p-1.5 shadow-md">
      <Input autoFocus value={title} onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" && title.trim()) onAdd(title.trim(), format, layer); if (e.key === "Escape") onCancel(); }}
        placeholder="Video title…" className="h-7 text-xs" />
      <div className="flex gap-1">
        <Select value={format} onValueChange={setFormat}>
          <SelectTrigger className="h-7 flex-1 text-xs"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="Short">Short</SelectItem>
            <SelectItem value="Long-Form">Long-Form</SelectItem>
          </SelectContent>
        </Select>
        <Select value={layer} onValueChange={(v) => setLayer(v as Layer)}>
          <SelectTrigger className="h-7 flex-1 text-xs"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="record">Record</SelectItem>
            <SelectItem value="publish">Publish</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex gap-1">
        <Button size="sm" variant="teal" className="h-6 flex-1 text-xs" onClick={() => title.trim() && onAdd(title.trim(), format, layer)}>Add</Button>
        <Button size="sm" variant="ghost" className="h-6 px-2 text-xs" onClick={onCancel}><X className="h-3 w-3" /></Button>
      </div>
    </div>
  );
}

function UnscheduledRail({ items, setDrag }: { items: CalVideo[]; setDrag: (it: DragItem) => void }) {
  const [q, setQ] = React.useState("");
  const shown = q.trim() ? items.filter((v) => v.title.toLowerCase().includes(q.toLowerCase())) : items;
  return (
    <aside className="space-y-2">
      <div className="flex items-center gap-1.5 text-sm font-medium">
        <CalendarClock className="h-4 w-4 text-muted-foreground" /> Unscheduled
        <span className="rounded-full bg-muted px-1.5 text-[10px] tabular-nums text-muted-foreground">{items.length}</span>
      </div>
      <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter…" className="h-8 text-xs" />
      <div className="max-h-[70vh] space-y-1 overflow-y-auto rounded-md border bg-card/40 p-1.5">
        {shown.length === 0 && <p className="px-1 py-3 text-center text-xs text-muted-foreground">Nothing to schedule.</p>}
        {shown.slice(0, 200).map((v) => (
          <a key={v.id} href={`/studio/videos/${v.id}`} draggable onDragStart={() => setDrag({ id: v.id, from: "unscheduled" })}
            title={v.title}
            className="flex cursor-grab items-center gap-1.5 truncate rounded px-1.5 py-1 text-xs hover:bg-accent active:cursor-grabbing">
            <VideoIcon className="h-3 w-3 shrink-0 text-muted-foreground" />
            <span className="truncate">{v.title}</span>
          </a>
        ))}
        {shown.length > 200 && <p className="px-1 py-2 text-center text-[10px] text-muted-foreground">Showing 200 of {shown.length} — filter to narrow.</p>}
      </div>
      <p className="text-[11px] text-muted-foreground">Drag onto a day to set its record date.</p>
    </aside>
  );
}

function LayerToggle({ on, color, label, onClick }: { on: boolean; color: "teal" | "gold"; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick}
      className={cn("flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs", on ? "bg-card" : "opacity-50")}>
      <Dot color={color} /> {label}
    </button>
  );
}

function Dot({ color }: { color: "teal" | "gold" }) {
  return <span className={cn("inline-block h-2 w-2 rounded-full", color === "teal" ? "bg-teal" : "bg-gold")} />;
}
