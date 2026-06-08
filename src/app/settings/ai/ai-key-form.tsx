"use client";

import * as React from "react";
import { toast } from "sonner";
import { Loader2, KeyRound, Save, Trash2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { saveApiKeyAction, removeApiKeyAction } from "./actions";

export function AiKeyForm({
  configured,
  masked,
  source,
}: {
  configured: boolean;
  masked: string | null;
  source: "app" | "env" | null;
}) {
  const [key, setKey] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  const [removing, setRemoving] = React.useState(false);

  const onSave = async () => {
    setSaving(true);
    try {
      const res = await saveApiKeyAction(key);
      if (!res.ok) toast.error(res.error ?? "Could not save key");
      else {
        toast.success("Key saved & verified");
        setKey("");
      }
    } finally {
      setSaving(false);
    }
  };

  const onRemove = async () => {
    setRemoving(true);
    try {
      const res = await removeApiKeyAction();
      if (!res.ok) toast.error(res.error ?? "Could not remove key");
      else toast.success("Key removed");
    } finally {
      setRemoving(false);
    }
  };

  return (
    <div className="space-y-3">
      {configured && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <CheckCircle2 className="h-4 w-4 text-teal" />
          <span className="text-muted-foreground">
            Key saved (<code className="rounded bg-muted px-1 py-0.5 text-xs">{masked}</code>)
            {source === "env" && " — from environment variable"}
          </span>
          {source === "app" && (
            <Button variant="ghost" size="sm" onClick={onRemove} disabled={removing} className="text-destructive">
              {removing ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <Trash2 className="mr-1.5 h-3.5 w-3.5" />}
              Remove
            </Button>
          )}
        </div>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <KeyRound className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="password"
            autoComplete="off"
            spellCheck={false}
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder={configured ? "Paste a new key to replace…" : "sk-or-v1-…"}
            className="pl-8 font-mono text-xs"
            onKeyDown={(e) => {
              if (e.key === "Enter" && key.trim() && !saving) onSave();
            }}
          />
        </div>
        <Button onClick={onSave} disabled={saving || !key.trim()} size="sm">
          {saving ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <Save className="mr-1.5 h-3.5 w-3.5" />}
          {saving ? "Verifying…" : "Save key"}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        The key is verified with OpenRouter before saving, stored in your database (service-role
        only, behind your password gate), and never shown in full again. Get one at{" "}
        <a className="text-teal underline" href="https://openrouter.ai/keys" target="_blank" rel="noreferrer">
          openrouter.ai/keys
        </a>.
      </p>
    </div>
  );
}
