import Link from "next/link";
import { Database, ShieldCheck, Palette, BookOpen, Bot } from "lucide-react";
import { PageHeader, NoticeBox } from "@/components/ui/misc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { countRows } from "@/server/repositories";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const [topics, sources, claims] = await Promise.all([
    countRows("topics"),
    countRows("sources"),
    countRows("claims"),
  ]);

  return (
    <>
      <PageHeader
        title="Settings"
        description="Local-first configuration and a reminder of the governing principles."
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-4 w-4" /> Appearance
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Toggle light / dark mode</span>
            <ThemeToggle />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-4 w-4" /> Data
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p className="text-muted-foreground">
              Supabase (tcthh schema). {topics} topics · {sources} sources · {claims} claims.
            </p>
            <Button asChild variant="outline" size="sm">
              <Link href="/admin">Import &amp; backup →</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-4 w-4" /> AI Models
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p className="text-muted-foreground">
              Connect OpenRouter to reach OpenAI, Anthropic, Grok, Google, DeepSeek, Qwen &amp; Mistral
              models — as verification-required draft assistance only.
            </p>
            <Button asChild variant="outline" size="sm">
              <Link href="/settings/ai">Configure AI models →</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4" /> Governing principles
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <NoticeBox tone="teal">
            The purpose is not to become known. The purpose is to make the Creator known.
          </NoticeBox>
          <ul className="list-inside list-disc space-y-1 text-muted-foreground">
            <li>Allah remains the center; religions and civilizations are supporting lenses.</li>
            <li>Learning governs distribution — never publish beyond knowledge.</li>
            <li>History is seeded lightly during the foundational phase.</li>
            <li>Separate revelation, authentic Sunnah, scholarship, history, inference, and speculation.</li>
            <li>Sensitive claims carry confidence, sensitivity, citations, and scholar-review status.</li>
            <li>Never fabricate Qur&apos;an text, hadith gradings, citations, dates, or scholar positions.</li>
          </ul>
        </CardContent>
      </Card>

      <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
        <BookOpen className="h-3.5 w-3.5" />
        The Creator Through Human History — a lifelong research &amp; knowledge-distribution platform.
      </p>
    </>
  );
}
