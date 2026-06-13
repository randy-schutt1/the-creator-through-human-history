"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Search, X, ExternalLink, Loader2, Link2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/misc";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import {
  searchReferences, attachReference, detachReference, addExternalLink,
} from "@/server/video-actions";
import type { ResolvedReference, RefCandidate } from "@/server/video-data";

export function ReferenceTab({ videoId, references }: { videoId: string; references: ResolvedReference[] }) {
  const router = useRouter();
  const [pickerOpen, setPickerOpen] = React.useState(false);

  // Group attached references by library label, preserving sort order.
  const groups = React.useMemo(() => {
    const m = new Map<string, ResolvedReference[]>();
    for (const r of references) (m.get(r.label) ?? m.set(r.label, []).get(r.label)!).push(r);
    return [...m.entries()];
  }, [references]);

  const detach = async (r: ResolvedReference) => {
    const res = await detachReference(videoId, r.id);
    if (!res.ok) return toast.error(res.error ?? "Could not detach");
    toast.success("Reference removed");
    router.refresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {references.length} reference{references.length === 1 ? "" : "s"} attached
        </p>
        <Button type="button" variant="teal" size="sm" onClick={() => setPickerOpen(true)}>
          <Plus className="h-4 w-4" /> Add reference
        </Button>
      </div>

      {references.length === 0 ? (
        <EmptyState
          title="No references yet"
          description="Attach sources, notes, Qur'an or hadith anchors, and claims so your script draws only on material you've vetted."
        />
      ) : (
        <div className="space-y-5">
          {groups.map(([label, items]) => (
            <div key={label} className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</h4>
              <ul className="space-y-2">
                {items.map((r) => (
                  <li key={r.id} className="flex items-start gap-3 rounded-md border bg-card p-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <Link href={r.href} className="truncate text-sm font-medium text-teal hover:underline">
                          {r.title}
                        </Link>
                        {r.missing && (
                          <Badge tone="blocked" className="gap-1"><AlertTriangle className="h-3 w-3" /> deleted</Badge>
                        )}
                      </div>
                      {r.subtitle && <p className="truncate text-xs text-muted-foreground">{r.subtitle}</p>}
                      {r.citationLocator && <p className="text-xs text-muted-foreground">📍 {r.citationLocator}</p>}
                      {r.note && <p className="mt-1 text-xs italic text-muted-foreground">{r.note}</p>}
                      {r.refTable === "claims" && r.doNotSay && (
                        <p className="mt-1 rounded border border-blocked/30 bg-blocked/5 px-2 py-1 text-xs text-blocked">
                          Do not say: {r.doNotSay}
                        </p>
                      )}
                    </div>
                    <Button type="button" variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={() => detach(r)} aria-label="Remove reference">
                      <X className="h-4 w-4" />
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {pickerOpen && (
        <ReferencePicker videoId={videoId} onClose={() => setPickerOpen(false)} onChanged={() => router.refresh()} />
      )}
    </div>
  );
}

function ReferencePicker({ videoId, onClose, onChanged }: { videoId: string; onClose: () => void; onChanged: () => void }) {
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<RefCandidate[]>([]);
  const [searching, setSearching] = React.useState(false);
  const [attaching, setAttaching] = React.useState<string | null>(null);
  const seq = React.useRef(0);

  React.useEffect(() => {
    const q = query.trim();
    if (!q) { setResults([]); return; }
    const id = ++seq.current;
    setSearching(true);
    const t = setTimeout(async () => {
      const hits = await searchReferences(videoId, q);
      if (id === seq.current) { setResults(hits); setSearching(false); }
    }, 250);
    return () => clearTimeout(t);
  }, [query, videoId]);

  const attach = async (c: RefCandidate) => {
    setAttaching(`${c.refTable}:${c.refId}`);
    const res = await attachReference(videoId, { refTable: c.refTable, refId: c.refId });
    setAttaching(null);
    if (!res.ok) return toast.error(res.error ?? "Could not attach");
    toast.success(`Attached ${c.label.toLowerCase()}`);
    setResults((rs) => rs.filter((r) => !(r.refTable === c.refTable && r.refId === c.refId)));
    onChanged();
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent side="center" className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Attach a reference</DialogTitle>
          <DialogDescription>
            Search your library — sources, notes, Qur&apos;an, hadith, and claims. Everything attached here is material you&apos;ve already vetted.
          </DialogDescription>
        </DialogHeader>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search the library…" className="pl-9" />
        </div>

        <div className="max-h-[40vh] space-y-1.5 overflow-y-auto">
          {searching && <p className="px-1 py-3 text-sm text-muted-foreground">Searching…</p>}
          {!searching && query.trim() && results.length === 0 && (
            <p className="px-1 py-3 text-sm text-muted-foreground">No matches. Try the external-link option below.</p>
          )}
          {results.map((c) => {
            const key = `${c.refTable}:${c.refId}`;
            return (
              <button
                key={key}
                type="button"
                onClick={() => attach(c)}
                disabled={attaching === key}
                className="flex w-full items-start gap-3 rounded-md border bg-card p-2.5 text-left hover:border-teal/40 disabled:opacity-60"
              >
                <Badge tone="neutral" className="mt-0.5 shrink-0">{c.label}</Badge>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{c.title}</p>
                  {c.subtitle && <p className="truncate text-xs text-muted-foreground">{c.subtitle}</p>}
                  <p className="truncate text-xs text-muted-foreground">{c.snippet}</p>
                </div>
                {attaching === key ? <Loader2 className="mt-1 h-4 w-4 shrink-0 animate-spin" /> : <Plus className="mt-1 h-4 w-4 shrink-0 text-teal" />}
              </button>
            );
          })}
        </div>

        <ExternalLinkForm videoId={videoId} onAdded={() => { toast.success("Link added to library & attached"); onChanged(); onClose(); }} />
      </DialogContent>
    </Dialog>
  );
}

function ExternalLinkForm({ videoId, onAdded }: { videoId: string; onAdded: () => void }) {
  const [open, setOpen] = React.useState(false);
  const [url, setUrl] = React.useState("");
  const [title, setTitle] = React.useState("");
  const [pending, setPending] = React.useState(false);

  const submit = async () => {
    setPending(true);
    const res = await addExternalLink(videoId, { url, title });
    setPending(false);
    if (!res.ok) return toast.error(res.error ?? "Could not add link");
    setUrl(""); setTitle("");
    onAdded();
  };

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="flex items-center gap-1.5 border-t pt-3 text-sm text-teal hover:underline">
        <Link2 className="h-4 w-4" /> Add an external link instead
      </button>
    );
  }
  return (
    <div className="space-y-2 border-t pt-3">
      <p className="flex items-center gap-1.5 text-sm font-medium"><ExternalLink className="h-4 w-4" /> Add external link</p>
      <p className="text-xs text-muted-foreground">Creates a Website source in your library, then attaches it here.</p>
      <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" />
      <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title (optional)" />
      <div className="flex gap-2">
        <Button type="button" variant="teal" size="sm" onClick={submit} disabled={pending || !url.trim()}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Add & attach
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>Cancel</Button>
      </div>
    </div>
  );
}
