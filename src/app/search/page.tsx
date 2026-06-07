import Link from "next/link";
import { Search as SearchIcon } from "lucide-react";
import { PageHeader, EmptyState } from "@/components/ui/misc";
import { Badge } from "@/components/ui/badge";
import { SearchBox } from "./search-box";
import { searchAll } from "@/server/search";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();
  const hits = query ? await searchAll(query) : [];

  return (
    <>
      <PageHeader
        title="Global Search"
        description="Search topics, sources, notes, Qur'an and hadith anchors, claims, timeline, content, and more."
      />
      <SearchBox initial={query} />

      {query === "" ? (
        <EmptyState
          icon={SearchIcon}
          title="Search the platform"
          description="Type a term above, or press ⌘K anywhere to open the command palette."
        />
      ) : hits.length === 0 ? (
        <EmptyState
          icon={SearchIcon}
          title={`No results for “${query}”`}
          description="Try a different term or check spelling."
        />
      ) : (
        <div className="mt-4 space-y-1">
          <p className="mb-2 text-sm text-muted-foreground">
            {hits.length} result{hits.length === 1 ? "" : "s"} for “{query}”
          </p>
          {hits.map((h, i) => (
            <Link
              key={i}
              href={h.href}
              className="flex items-start gap-3 rounded-lg border bg-card px-4 py-3 transition-colors hover:border-teal/40"
            >
              <Badge tone="neutral" className="mt-0.5 shrink-0">
                {h.type}
              </Badge>
              <div className="min-w-0">
                <div className="font-medium">{h.title}</div>
                <div className="truncate text-sm text-muted-foreground">{h.snippet}</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
