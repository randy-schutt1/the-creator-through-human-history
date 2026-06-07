import { describe, it, expect, beforeAll } from "vitest";
import { importWorkbook } from "@/server/import/importer";
import {
  listAll, getById, getManyByIds, createRow, updateRow, deleteRow, countRows,
  listWhere, countByColumn,
} from "@/server/repositories";
import { freshDb, KA_PATH } from "./helpers";

describe("data integrity", () => {
  beforeAll(async () => {
    await freshDb();
    await importWorkbook(KA_PATH, { dryRun: false });
  });

  it("topic ↔ source relationships are navigable through notes", async () => {
    const notes = await listAll("sourceNotes");
    const linked = notes.find((n) => n.topicId && n.sourceId)!;
    expect(linked).toBeTruthy();
    const topic = await getById("topics", linked.topicId);
    const [source] = await getManyByIds("sources", [linked.sourceId]);
    expect(topic).toBeTruthy();
    expect(source).toBeTruthy();
  });

  it("claims reference real sources by UUID", async () => {
    const claims = await listAll("claims");
    for (const c of claims) {
      if (!c.sourceIds) continue;
      const ids = JSON.parse(c.sourceIds) as string[];
      const found = await getManyByIds("sources", ids);
      expect(found.length).toBe(ids.length);
    }
  });

  it("listWhere filters by a relation column", async () => {
    const topic = await listAll("topics").then((t) => t[0]);
    const notes = await listWhere("sourceNotes", "topicId", topic.id);
    for (const n of notes) expect(n.topicId).toBe(topic.id);
  });

  it("countByColumn powers chart aggregates", async () => {
    const byPillar = await countByColumn("topics", "pillar");
    const sum = byPillar.reduce((s, r) => s + r.value, 0);
    const total = await countRows("topics");
    expect(sum).toBeLessThanOrEqual(total);
    expect(byPillar.every((r) => r.value > 0)).toBe(true);
  });

  it("supports a full CRUD round-trip via the repository layer", async () => {
    const created = await createRow("topics", {
      externalId: "TEST-CRUD",
      topic: "Test topic",
      pillar: "Tawhid",
      priority: "P0 - Foundation",
    });
    expect(created.id).toBeTruthy();
    const read = await getById("topics", created.id);
    expect(read!.topic).toBe("Test topic");

    await updateRow("topics", created.id, { topic: "Renamed topic" });
    const updated = await getById("topics", created.id);
    expect(updated!.topic).toBe("Renamed topic");
    expect(updated!.externalId).toBe("TEST-CRUD"); // preserved

    await deleteRow("topics", created.id);
    expect(await getById("topics", created.id)).toBeNull();
  });
});
