"use client";

import * as React from "react";
import { toast } from "sonner";
import { Loader2, Send, Star, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { NoticeBox } from "@/components/ui/misc";
import { testChatAction, saveDefaultModelAction } from "./actions";

export type ConsoleModel = { id: string; label: string };

export function AiConsole({
  models,
  defaultModel,
}: {
  models: ConsoleModel[];
  defaultModel: string | null;
}) {
  const [model, setModel] = React.useState(defaultModel ?? models[0]?.id ?? "");
  const [message, setMessage] = React.useState("Reply with one short sentence confirming you are reachable, and name which model you are.");
  const [reply, setReply] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState(false);
  const [savedDefault, setSavedDefault] = React.useState(defaultModel ?? "");

  const onSend = async () => {
    setPending(true);
    setReply(null);
    try {
      const res = await testChatAction(model, message);
      if (!res.ok) toast.error(res.error ?? "Request failed");
      else setReply(res.text ?? "");
    } finally {
      setPending(false);
    }
  };

  const onSaveDefault = async () => {
    const res = await saveDefaultModelAction(model);
    if (!res.ok) toast.error(res.error ?? "Could not save");
    else {
      setSavedDefault(model);
      toast.success("Saved as default model");
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Select value={model} onValueChange={setModel}>
          <SelectTrigger className="sm:max-w-md">
            <SelectValue placeholder="Select a model…" />
          </SelectTrigger>
          <SelectContent>
            {models.map((m) => (
              <SelectItem key={m.id} value={m.id}>
                {m.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          size="sm"
          onClick={onSaveDefault}
          disabled={!model || model === savedDefault}
          title="Remember this as the default model"
        >
          <Star className={`mr-1.5 h-3.5 w-3.5 ${model === savedDefault ? "fill-current" : ""}`} />
          {model === savedDefault ? "Default" : "Set default"}
        </Button>
      </div>

      <Textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        rows={3}
        placeholder="Type a test prompt…"
      />

      <Button onClick={onSend} disabled={pending || !model} size="sm">
        {pending ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <Send className="mr-1.5 h-3.5 w-3.5" />}
        {pending ? "Calling model…" : "Send test"}
      </Button>

      {reply !== null && (
        <div className="rounded-md border bg-muted/40 p-3 text-sm">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Bot className="h-3.5 w-3.5" /> {model}
          </div>
          <p className="whitespace-pre-wrap">{reply}</p>
        </div>
      )}

      <NoticeBox tone="gold">
        Model output is an <strong>unverified draft assistant</strong> — never a source of
        Qur&apos;an text, hadith gradings, citations, or scholar positions. Verify before any use.
      </NoticeBox>
    </div>
  );
}
