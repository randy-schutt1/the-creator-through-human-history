"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Save, X } from "lucide-react";
import type { ModuleConfig, Field } from "@/lib/modules";
import type { FormOptions } from "@/server/module-data";
import type { ModuleKey } from "@/server/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { InfoHint } from "@/components/ui/tooltip";
import { saveRecord } from "@/server/record-actions";

type RecordData = Record<string, unknown>;

export function RecordForm({
  config,
  options,
  record,
}: {
  config: ModuleConfig;
  options: FormOptions;
  record: RecordData | null;
}) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);
  const id = (record?.id as string) ?? null;

  const initial = React.useMemo(() => {
    const v: RecordData = {};
    for (const f of config.fields) {
      if (f.kind === "relation" && f.rel?.multi) {
        try {
          v[f.name] = record?.[f.name] ? JSON.parse(record[f.name] as string) : [];
        } catch {
          v[f.name] = [];
        }
      } else {
        v[f.name] = record?.[f.name] ?? "";
      }
    }
    return v;
  }, [config, record]);

  const [values, setValues] = React.useState<RecordData>(initial);
  const [dirty, setDirty] = React.useState(false);
  const set = (name: string, val: unknown) => {
    setValues((v) => ({ ...v, [name]: val }));
    setDirty(true);
  };

  React.useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPending(true);
    const res = await saveRecord(config.key as ModuleKey, id, values);
    setPending(false);
    if (!res.ok) {
      toast.error(res.error ?? "Save failed");
      return;
    }
    setDirty(false);
    toast.success(`${config.singular} ${id ? "updated" : "created"}`);
    router.push(`${config.route}/${res.id}`);
    router.refresh();
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
        {config.fields.map((f) => (
          <FieldInput
            key={f.name}
            field={f}
            value={values[f.name]}
            options={options}
            onChange={(v) => set(f.name, v)}
          />
        ))}
      </div>
      <div className="flex items-center gap-2 border-t pt-4">
        <Button type="submit" variant="teal" disabled={pending}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {id ? "Save changes" : `Create ${config.singular.toLowerCase()}`}
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            if (!dirty || confirm("Discard unsaved changes?")) router.back();
          }}
        >
          <X className="h-4 w-4" /> Cancel
        </Button>
      </div>
    </form>
  );
}

function FieldInput({
  field,
  value,
  options,
  onChange,
}: {
  field: Field;
  value: unknown;
  options: FormOptions;
  onChange: (v: unknown) => void;
}) {
  const labelEl = (
    <Label className="flex items-center" htmlFor={field.name}>
      {field.label}
      {field.help && <InfoHint>{field.help}</InfoHint>}
    </Label>
  );
  const wrap = (child: React.ReactNode) => (
    <div className={`space-y-1.5 ${field.span2 ? "sm:col-span-2" : ""}`}>
      {labelEl}
      {child}
    </div>
  );

  switch (field.kind) {
    case "textarea":
    case "arabic":
      return wrap(
        <Textarea
          id={field.name}
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
          className={field.kind === "arabic" ? "arabic min-h-[100px]" : ""}
          rows={field.kind === "arabic" ? 4 : 3}
        />
      );
    case "number":
      return wrap(
        <Input
          id={field.name}
          type="number"
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    case "date":
      return wrap(
        <Input
          id={field.name}
          type="date"
          value={((value as string) ?? "").slice(0, 10)}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    case "lookup":
    case "select": {
      const opts =
        field.kind === "lookup" ? options.lookups[field.lookup ?? ""] ?? [] : field.options ?? [];
      const cur = (value as string) || "";
      return wrap(
        <Select value={cur || "__none__"} onValueChange={(v) => onChange(v === "__none__" ? "" : v)}>
          <SelectTrigger id={field.name}>
            <SelectValue placeholder="Select…" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__none__">— None —</SelectItem>
            {opts.map((o) => (
              <SelectItem key={o} value={o}>
                {o}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    }
    case "relation": {
      const rel = options.relations[field.name] ?? [];
      if (field.rel?.multi) {
        const selected = (value as string[]) ?? [];
        return wrap(
          <div className="max-h-44 space-y-1 overflow-y-auto rounded-md border p-2">
            {rel.length === 0 && (
              <p className="px-1 py-2 text-xs text-muted-foreground">No records to link yet.</p>
            )}
            {rel.map((o) => (
              <label key={o.id} className="flex cursor-pointer items-center gap-2 rounded px-1 py-1 text-sm hover:bg-accent/50">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-input"
                  checked={selected.includes(o.id)}
                  onChange={(e) =>
                    onChange(
                      e.target.checked
                        ? [...selected, o.id]
                        : selected.filter((s) => s !== o.id)
                    )
                  }
                />
                <span className="truncate">{o.label}</span>
              </label>
            ))}
          </div>
        );
      }
      const cur = (value as string) || "";
      return wrap(
        <Select value={cur || "__none__"} onValueChange={(v) => onChange(v === "__none__" ? "" : v)}>
          <SelectTrigger id={field.name}>
            <SelectValue placeholder="Select…" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__none__">— None —</SelectItem>
            {rel.map((o) => (
              <SelectItem key={o.id} value={o.id}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    }
    default:
      return wrap(
        <Input
          id={field.name}
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
        />
      );
  }
}
