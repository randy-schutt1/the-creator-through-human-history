"use server";

import { revalidatePath } from "next/cache";
import type { ModuleKey } from "@/server/schema";
import { moduleConfig } from "@/lib/modules";
import { createRow, updateRow, deleteRow, getById } from "@/server/repositories";

type Values = Record<string, unknown>;

/** Coerce form values to storage shape per the module's field config. */
function normalize(module: ModuleKey, values: Values): Values {
  const cfg = moduleConfig(module);
  if (!cfg) return values;
  const out: Values = {};
  for (const f of cfg.fields) {
    const v = values[f.name];
    if (f.kind === "number") {
      const n = v == null || v === "" ? null : Number(v);
      out[f.name] = Number.isFinite(n as number) ? n : null;
    } else if (f.kind === "relation" && f.rel?.multi) {
      const arr = Array.isArray(v) ? v.filter(Boolean) : [];
      out[f.name] = arr.length ? JSON.stringify(arr) : null;
    } else {
      const s = typeof v === "string" ? v.trim() : v;
      out[f.name] = s === "" || s === undefined ? null : s;
    }
  }
  return out;
}

export async function saveRecord(
  module: ModuleKey,
  id: string | null,
  values: Values
): Promise<{ ok: boolean; id?: string; error?: string }> {
  try {
    const data = normalize(module, values);
    if (id) {
      await updateRow(module, id, data);
      revalidatePath(moduleConfig(module)?.route ?? "/");
      revalidatePath(`${moduleConfig(module)?.route}/${id}`);
      return { ok: true, id };
    } else {
      const row = await createRow(module, data);
      revalidatePath(moduleConfig(module)?.route ?? "/");
      revalidatePath("/");
      return { ok: true, id: row.id };
    }
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

export async function deleteRecord(
  module: ModuleKey,
  id: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const existing = await getById(module, id);
    if (!existing) return { ok: false, error: "Record not found." };
    await deleteRow(module, id);
    revalidatePath(moduleConfig(module)?.route ?? "/");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}
