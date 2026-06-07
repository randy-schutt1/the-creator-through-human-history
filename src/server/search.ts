import type { ModuleKey } from "@/server/schema";
import { listAll } from "@/server/repositories";
import { truncate } from "@/lib/utils";

export type SearchHit = {
  type: string;
  module: ModuleKey;
  href: string;
  title: string;
  snippet: string;
};

type Spec = {
  module: ModuleKey;
  type: string;
  route: string;
  titleField: string;
  fields: string[];
};

const SPECS: Spec[] = [
  { module: "topics", type: "Topic", route: "/topics", titleField: "topic", fields: ["topic", "subtopic", "centralQuestion", "learningObjective", "pillar", "notes", "externalId"] },
  { module: "sources", type: "Source", route: "/sources", titleField: "title", fields: ["title", "authorOrCollection", "scope", "reliabilityUse", "sourceType", "externalId"] },
  { module: "sourceNotes", type: "Note", route: "/notes", titleField: "summary", fields: ["summary", "quoteOrExtract", "interpretationOrApplication", "tags", "citationLocator"] },
  { module: "quranIndex", type: "Qur'an", route: "/quran", titleField: "surah", fields: ["surah", "ayahRange", "useCase", "pillar", "arabicOrTranslationNote", "notes"] },
  { module: "hadithIndex", type: "Hadith", route: "/hadith", titleField: "reference", fields: ["collection", "reference", "summary", "pillar", "gradingOrStatus"] },
  { module: "timeline", type: "Timeline", route: "/timeline", titleField: "eventOrEra", fields: ["eventOrEra", "periodOrApproximation", "revelationEstablished", "historicalContext", "category"] },
  { module: "entities", type: "Entity", route: "/entities", titleField: "name", fields: ["name", "entityType", "traditionOrContext", "researchNotes"] },
  { module: "religionsCultures", type: "Tradition", route: "/religions", titleField: "traditionOrCulture", fields: ["traditionOrCulture", "researchQuestion", "viewOfSupremeReality", "notes"] },
  { module: "claims", type: "Claim", route: "/claims", titleField: "claim", fields: ["claim", "claimType", "allowedPublicWording", "notes"] },
  { module: "researchQueue", type: "Research", route: "/research", titleField: "question", fields: ["question", "whyItMatters", "outcome"] },
  { module: "contentIdeas", type: "Idea", route: "/ideas", titleField: "workingTitle", fields: ["workingTitle", "hook", "coreTakeaway", "pillar"] },
  { module: "shorts", type: "Short", route: "/shorts", titleField: "title", fields: ["title", "platform", "notes"] },
  { module: "longform", type: "Long-form", route: "/longform", titleField: "workingTitle", fields: ["workingTitle", "purpose", "notes"] },
  { module: "publications", type: "Publication", route: "/publications", titleField: "title", fields: ["title", "type", "notes"] },
  { module: "glossary", type: "Glossary", route: "/glossary", titleField: "term", fields: ["term", "arabicOrTransliteration", "workingDefinition", "category"] },
];

export async function searchAll(query: string, limit = 60): Promise<SearchHit[]> {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const hits: SearchHit[] = [];

  await Promise.all(
    SPECS.map(async (spec) => {
      const rows = await listAll(spec.module);
      for (const r of rows) {
        const hay = spec.fields.map((f) => r[f]).filter(Boolean).join("  ");
        if (!hay.toLowerCase().includes(q)) continue;
        // Build a snippet around the match.
        const lower = hay.toLowerCase();
        const at = lower.indexOf(q);
        const start = Math.max(0, at - 40);
        const snippet = (start > 0 ? "…" : "") + hay.slice(start, start + 120);
        hits.push({
          type: spec.type,
          module: spec.module,
          href: `${spec.route}/${r.id}`,
          title: String(r[spec.titleField] ?? r.externalId ?? "Untitled"),
          snippet: truncate(snippet, 140),
        });
      }
    })
  );

  // Prioritize title matches.
  return hits
    .sort((a, b) => {
      const at = a.title.toLowerCase().includes(q) ? 0 : 1;
      const bt = b.title.toLowerCase().includes(q) ? 0 : 1;
      return at - bt;
    })
    .slice(0, limit);
}
