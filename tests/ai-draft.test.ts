import { describe, it, expect, beforeAll } from "vitest";
import { createRow } from "@/server/repositories";
import { gatherReferenceText } from "@/server/video-data";
import { draftScript } from "@/server/ai/script-draft";
import { freshDb } from "./helpers";

describe("AI draft — prompt material assembly + guardrails", () => {
  let videoId: string;

  beforeAll(async () => {
    await freshDb();
    const video = await createRow("videos", { title: "Why pray?", format: "Short", stage: "Researching" });
    videoId = video.id;
    const note = await createRow("sourceNotes", { summary: "Prayer is the pillar after shahada", quoteOrExtract: "…", confidence: "High" });
    const claim = await createRow("claims", {
      claim: "Prayer is obligatory five times daily",
      claimType: "Doctrinal",
      allowedPublicWording: "The five daily prayers are obligatory.",
      doNotSay: "Do not claim a specific reward count without a source.",
    });
    const hadith = await createRow("hadithIndex", { collection: "Bukhari", reference: "8", summary: "Islam built on five", gradingOrStatus: "Sahih" });
    await createRow("videoReferences", { videoId, refTable: "source_notes", refId: note.id, sortOrder: 0 });
    await createRow("videoReferences", { videoId, refTable: "claims", refId: claim.id, sortOrder: 1 });
    await createRow("videoReferences", { videoId, refTable: "hadith_index", refId: hadith.id, citationLocator: "Book 2", sortOrder: 2 });
  });

  it("includes only attached material, with claim and hadith constraints", async () => {
    const { text, count } = await gatherReferenceText(videoId);
    expect(count).toBe(3);
    expect(text).toContain("Prayer is the pillar"); // note summary
    expect(text).toContain("Allowed wording: The five daily prayers are obligatory.");
    expect(text).toContain("DO NOT SAY: Do not claim a specific reward count");
    expect(text).toContain("Grading (as recorded): Sahih");
    expect(text).toContain("Do not assign or imply any grading"); // hadith guard line
  });

  it("returns nothing for a video with no references", async () => {
    const empty = await createRow("videos", { title: "Empty", format: "Short", stage: "Idea" });
    const { count } = await gatherReferenceText(empty.id);
    expect(count).toBe(0);
  });

  it("draftScript refuses when no references are attached", async () => {
    const empty = await createRow("videos", { title: "No refs", format: "Short", stage: "Idea" });
    const res = await draftScript(empty.id);
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/reference|configured/i); // refuses (no refs) or no key in test env
  });
});
