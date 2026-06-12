import { describe, it, expect, beforeAll } from "vitest";
import { createRow } from "@/server/repositories";
import { resolveVideoReferences, searchReferenceCandidates } from "@/server/video-data";
import { freshDb } from "./helpers";

describe("video reference resolution + scoped search", () => {
  let videoId: string;
  let sourceId: string;
  let claimId: string;

  beforeAll(async () => {
    await freshDb();
    const video = await createRow("videos", { title: "Tawhid in creation", format: "Long-Form", stage: "Researching" });
    videoId = video.id;
    const source = await createRow("sources", { title: "Kitab al-Tawhid", authorOrCollection: "Ibn Abd al-Wahhab", sourceType: "Aqeedah" });
    sourceId = source.id;
    const quran = await createRow("quranIndex", { surah: "Al-Ikhlas", ayahRange: "1-4", useCase: "Pure monotheism" });
    const claim = await createRow("claims", { claim: "God is one", claimType: "Doctrinal", doNotSay: "Never equate metaphors with the divine essence.", scholarReviewStatus: "Approved for public wording" });
    claimId = claim.id;

    // Attach in deliberate (non-sorted) order; sortOrder should drive output.
    await createRow("videoReferences", { videoId, refTable: "claims", refId: claimId, sortOrder: 2 });
    await createRow("videoReferences", { videoId, refTable: "sources", refId: sourceId, citationLocator: "p. 12", note: "Core text", sortOrder: 0 });
    await createRow("videoReferences", { videoId, refTable: "quran_index", refId: quran.id, sortOrder: 1 });
  });

  it("resolves references ordered by sortOrder with display fields", async () => {
    const refs = await resolveVideoReferences(videoId);
    expect(refs.map((r) => r.label)).toEqual(["Source", "Qur'an", "Claim"]); // sortOrder 0,1,2
    const source = refs[0];
    expect(source.title).toBe("Kitab al-Tawhid");
    expect(source.href).toBe(`/sources/${sourceId}`);
    expect(source.citationLocator).toBe("p. 12");
    expect(source.missing).toBe(false);
  });

  it("surfaces the claim's do-not-say wording as a guardrail", async () => {
    const refs = await resolveVideoReferences(videoId);
    const claim = refs.find((r) => r.refTable === "claims")!;
    expect(claim.doNotSay).toMatch(/Never equate/);
    expect(claim.scholarReviewStatus).toBe("Approved for public wording");
  });

  it("flags a reference whose target was deleted", async () => {
    const v2 = await createRow("videos", { title: "Orphan refs", format: "Short", stage: "Idea" });
    await createRow("videoReferences", { videoId: v2.id, refTable: "sources", refId: "does-not-exist", sortOrder: 0 });
    const refs = await resolveVideoReferences(v2.id);
    expect(refs[0].missing).toBe(true);
    expect(refs[0].title).toBe("(deleted)");
  });

  it("scoped search finds library items and respects the exclude set", async () => {
    const all = await searchReferenceCandidates("tawhid");
    expect(all.some((c) => c.refTable === "sources" && c.refId === sourceId)).toBe(true);

    const exclude = new Set([`sources:${sourceId}`]);
    const filtered = await searchReferenceCandidates("tawhid", { exclude });
    expect(filtered.some((c) => c.refId === sourceId)).toBe(false);
  });

  it("search matches across multiple libraries", async () => {
    const hits = await searchReferenceCandidates("monotheism"); // quran useCase
    expect(hits.some((c) => c.refTable === "quran_index")).toBe(true);
  });
});
