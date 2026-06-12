import { describe, it, expect, beforeAll } from "vitest";
import {
  createRow, getById, updateRow, deleteRow, listAll, listWhere,
} from "@/server/repositories";
import { freshDb } from "./helpers";

describe("videos + video_references", () => {
  beforeAll(async () => {
    await freshDb();
  });

  it("round-trips a video through the repository (camel ↔ snake)", async () => {
    const created = await createRow("videos", {
      externalId: "VID-TEST",
      title: "What is Tawhid?",
      format: "Short",
      stage: "Idea",
      hook: "The one idea that reframes everything.",
      script: "# Cold open\nAsk the question…",
      recordDate: "2026-06-15",
      publishDate: "2026-06-18",
      views: 0,
    });
    expect(created.id).toBeTruthy();

    const read = await getById("videos", created.id);
    expect(read!.title).toBe("What is Tawhid?");
    expect(read!.format).toBe("Short");
    expect(read!.script).toContain("Cold open");
    expect(read!.recordDate).toBe("2026-06-15");

    await updateRow("videos", created.id, { stage: "Recorded", views: 1200 });
    const updated = await getById("videos", created.id);
    expect(updated!.stage).toBe("Recorded");
    expect(updated!.views).toBe(1200);
    expect(updated!.externalId).toBe("VID-TEST"); // preserved

    await deleteRow("videos", created.id);
    expect(await getById("videos", created.id)).toBeNull();
  });

  it("attaches references to a video and queries them by videoId", async () => {
    const video = await createRow("videos", { title: "Signs in creation", format: "Long-Form", stage: "Researching" });
    await createRow("videoReferences", {
      videoId: video.id,
      refTable: "sources",
      refId: "SRC-001",
      citationLocator: "p. 42",
      note: "Core argument",
      sortOrder: 0,
    });
    await createRow("videoReferences", {
      videoId: video.id,
      refTable: "quran_index",
      refId: "QUR-010",
      sortOrder: 1,
    });

    const refs = await listWhere("videoReferences", "videoId", video.id);
    expect(refs).toHaveLength(2);
    expect(refs.map((r) => r.refTable).sort()).toEqual(["quran_index", "sources"]);
    const withLocator = refs.find((r) => r.citationLocator);
    expect(withLocator!.citationLocator).toBe("p. 42");

    // references for an unrelated video do not leak in
    const other = await createRow("videos", { title: "Other", format: "Short", stage: "Idea" });
    expect(await listWhere("videoReferences", "videoId", other.id)).toHaveLength(0);
    expect((await listAll("videos")).length).toBeGreaterThanOrEqual(2);
  });
});
