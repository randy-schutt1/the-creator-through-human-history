"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, AlertTriangle, X, ArrowRight, Loader2, Video as VideoIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ValueBadge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn, formatDate } from "@/lib/utils";
import { setVideoStage } from "@/server/video-actions";
import type { Readiness } from "@/server/video-data";

/* eslint-disable @typescript-eslint/no-explicit-any */
const DONE_STAGES = ["Recorded", "Editing", "Scheduled", "Posted", "On Hold", "Canceled"];

export function TodayCard({
  video, readiness, overdue,
}: {
  video: Record<string, any>;
  readiness: Readiness;
  overdue?: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);
  const recorded = DONE_STAGES.includes(String(video.stage ?? ""));

  const markRecorded = async () => {
    setPending(true);
    const res = await setVideoStage(video.id, "Recorded");
    setPending(false);
    if (!res.ok) return toast.error(res.error ?? "Could not update");
    toast.success("Marked recorded");
    router.refresh();
  };

  return (
    <Card className={cn(readiness.blocked && "border-blocked/40")}>
      <CardContent className="space-y-3 pt-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/studio/videos/${video.id}`} className="block truncate text-base font-medium hover:text-teal">
              {video.title || "Untitled"}
            </Link>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              {video.format && <ValueBadge value={String(video.format)} />}
              {video.stage && <ValueBadge value={String(video.stage)} />}
              {video.recordDate && (
                <span className={cn("text-xs", overdue ? "font-medium text-blocked" : "text-muted-foreground")}>
                  {overdue ? "Overdue · " : ""}record {formatDate(String(video.recordDate))}
                </span>
              )}
            </div>
          </div>
        </div>

        <ul className="grid grid-cols-2 gap-x-4 gap-y-1">
          {readiness.items.map((it) => (
            <li key={it.label} className="flex items-center gap-1.5 text-xs">
              <StateIcon state={it.state} /> <span className={cn(it.state !== "pass" && "text-muted-foreground")}>{it.label}</span>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2 border-t pt-3">
          <Button asChild size="sm" variant="teal">
            <Link href={`/studio/videos/${video.id}`}><VideoIcon className="h-4 w-4" /> Open card</Link>
          </Button>
          {!recorded ? (
            <Button size="sm" variant="outline" onClick={markRecorded} disabled={pending}>
              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />} Mark recorded
            </Button>
          ) : (
            <span className="flex items-center gap-1 text-xs text-verified"><Check className="h-3.5 w-3.5" /> {String(video.stage)}</span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function StateIcon({ state }: { state: "pass" | "warn" | "fail" }) {
  if (state === "pass") return <Check className="h-3.5 w-3.5 shrink-0 text-verified" />;
  if (state === "fail") return <X className="h-3.5 w-3.5 shrink-0 text-blocked" />;
  return <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-review" />;
}
/* eslint-enable @typescript-eslint/no-explicit-any */
