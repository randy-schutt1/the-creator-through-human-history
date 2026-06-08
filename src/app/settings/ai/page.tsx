import Link from "next/link";
import { Bot, KeyRound, CheckCircle2, AlertTriangle, ArrowLeft } from "lucide-react";
import { PageHeader, NoticeBox } from "@/components/ui/misc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { isConfigured, maskedKey, listModels, PROVIDERS } from "@/server/ai/openrouter";
import { getSetting, SETTING_KEYS } from "@/server/settings";
import { AiConsole, type ConsoleModel } from "./ai-console";

export const dynamic = "force-dynamic";

export default async function AiSettingsPage() {
  const configured = isConfigured();
  const masked = maskedKey();
  const defaultModel = await getSetting(SETTING_KEYS.aiDefaultModel);

  let groups: Awaited<ReturnType<typeof listModels>>["groups"] = [];
  let total = 0;
  let loadError: string | null = null;
  if (configured) {
    try {
      const res = await listModels();
      groups = res.groups;
      total = res.total;
    } catch (e) {
      loadError = (e as Error).message;
    }
  }

  const consoleModels: ConsoleModel[] = groups.flatMap((g) =>
    g.models.map((m) => ({ id: m.id, label: `${g.label} · ${m.name}` }))
  );

  return (
    <>
      <div className="mb-2">
        <Button asChild variant="ghost" size="sm" className="-ml-2 text-muted-foreground">
          <Link href="/settings"><ArrowLeft className="mr-1.5 h-3.5 w-3.5" /> Settings</Link>
        </Button>
      </div>
      <PageHeader
        title="AI Models"
        description="One OpenRouter key reaches OpenAI, Anthropic, xAI (Grok), Google, DeepSeek, Qwen, and Mistral."
      />

      {/* Connection status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <KeyRound className="h-4 w-4" /> OpenRouter connection
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          {configured ? (
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="teal" className="gap-1">
                <CheckCircle2 className="h-3 w-3" /> Connected
              </Badge>
              <span className="text-muted-foreground">
                Key <code className="rounded bg-muted px-1 py-0.5 text-xs">{masked}</code>
                {total > 0 && <> · {total} models across {groups.length} providers</>}
              </span>
            </div>
          ) : (
            <NoticeBox tone="gold">
              <span className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  No key configured. Add <code className="rounded bg-muted px-1 py-0.5 text-xs">OPENROUTER_API_KEY</code>{" "}
                  to <code className="rounded bg-muted px-1 py-0.5 text-xs">.env.local</code> (local) and your Vercel
                  project env (deployed), then reload. Get a key at{" "}
                  <a className="text-teal underline" href="https://openrouter.ai/keys" target="_blank" rel="noreferrer">
                    openrouter.ai/keys
                  </a>.
                </span>
              </span>
            </NoticeBox>
          )}
          {loadError && (
            <NoticeBox tone="blocked">Could not load models: {loadError}</NoticeBox>
          )}
        </CardContent>
      </Card>

      {/* Test console */}
      {configured && consoleModels.length > 0 && (
        <Card className="mt-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-4 w-4" /> Test a model
            </CardTitle>
          </CardHeader>
          <CardContent>
            <AiConsole models={consoleModels} defaultModel={defaultModel} />
          </CardContent>
        </Card>
      )}

      {/* Catalog */}
      {configured && groups.length > 0 && (
        <Card className="mt-4">
          <CardHeader>
            <CardTitle>Available models</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {groups.map((g) => (
              <div key={g.slug}>
                <div className="mb-1.5 flex items-center gap-2">
                  <Badge tone="gold">{g.label}</Badge>
                  <span className="text-xs text-muted-foreground">{g.models.length} models</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {g.models.map((m) => (
                    <code
                      key={m.id}
                      title={m.contextLength ? `${m.contextLength.toLocaleString()} token context` : undefined}
                      className="rounded border bg-muted/40 px-1.5 py-0.5 text-xs text-muted-foreground"
                    >
                      {m.id}
                    </code>
                  ))}
                </div>
              </div>
            ))}
            <p className="text-xs text-muted-foreground">
              Showing models from the supported providers ({Object.values(PROVIDERS).join(", ")}). OpenRouter exposes
              more; tell me if you want others surfaced.
            </p>
          </CardContent>
        </Card>
      )}
    </>
  );
}
