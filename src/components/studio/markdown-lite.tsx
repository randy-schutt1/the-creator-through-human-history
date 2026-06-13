/**
 * Minimal, dependency-free Markdown renderer for the script preview and
 * teleprompter. Handles the subset a script needs — headings, bullet/numbered
 * lists, bold/italic, and paragraphs — and renders to React elements (no
 * dangerouslySetInnerHTML). Anything fancier is intentionally out of scope per
 * the spec ("textarea + preview is fine; no heavy editor dependency").
 */
import * as React from "react";
import { cn } from "@/lib/utils";

/** Inline **bold** / *italic* / `code` → React nodes. */
function inline(text: string, keyBase: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g).filter(Boolean);
  return tokens.map((tok, i) => {
    const key = `${keyBase}-${i}`;
    if (/^\*\*[^*]+\*\*$/.test(tok)) return <strong key={key}>{tok.slice(2, -2)}</strong>;
    if (/^\*[^*]+\*$/.test(tok)) return <em key={key}>{tok.slice(1, -1)}</em>;
    if (/^`[^`]+`$/.test(tok)) return <code key={key} className="rounded bg-muted px-1 py-0.5 text-[0.9em]">{tok.slice(1, -1)}</code>;
    return <React.Fragment key={key}>{tok}</React.Fragment>;
  });
}

export function MarkdownLite({ text, className }: { text?: string | null; className?: string }) {
  const src = String(text ?? "").replace(/\r\n/g, "\n");
  if (!src.trim()) {
    return <p className={cn("text-sm text-muted-foreground", className)}>Nothing written yet.</p>;
  }

  const lines = src.split("\n");
  const blocks: React.ReactNode[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let para: string[] = [];
  let key = 0;

  const flushPara = () => {
    if (para.length) {
      blocks.push(<p key={`p-${key++}`} className="leading-relaxed">{inline(para.join(" "), `p${key}`)}</p>);
      para = [];
    }
  };
  const flushList = () => {
    if (list) {
      const items = list.items.map((it, i) => <li key={i}>{inline(it, `li${key}-${i}`)}</li>);
      blocks.push(
        list.ordered
          ? <ol key={`ol-${key++}`} className="ml-5 list-decimal space-y-1">{items}</ol>
          : <ul key={`ul-${key++}`} className="ml-5 list-disc space-y-1">{items}</ul>
      );
      list = null;
    }
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    const h = /^(#{1,4})\s+(.*)$/.exec(line);
    const bullet = /^[-*]\s+(.*)$/.exec(line);
    const numbered = /^\d+\.\s+(.*)$/.exec(line);

    if (h) {
      flushPara(); flushList();
      const level = h[1].length;
      const sizes = ["text-2xl", "text-xl", "text-lg", "text-base"];
      blocks.push(
        React.createElement(
          `h${Math.min(level + 1, 6)}`,
          { key: `h-${key++}`, className: cn("font-semibold tracking-tight", sizes[level - 1]) },
          inline(h[2], `h${key}`)
        )
      );
    } else if (bullet) {
      flushPara();
      if (!list || list.ordered) { flushList(); list = { ordered: false, items: [] }; }
      list.items.push(bullet[1]);
    } else if (numbered) {
      flushPara();
      if (!list || !list.ordered) { flushList(); list = { ordered: true, items: [] }; }
      list.items.push(numbered[1]);
    } else if (line.trim() === "") {
      flushPara(); flushList();
    } else {
      flushList();
      para.push(line);
    }
  }
  flushPara(); flushList();

  return <div className={cn("space-y-3", className)}>{blocks}</div>;
}
