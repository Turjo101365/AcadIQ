import type { AiStatus } from "../../../services/aiService";
import { AlertCircle, CheckCircle2, Cpu } from "lucide-react";
import { Badge } from "../../ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../ui/card";

interface OllamaStatusProps {
  status: AiStatus | undefined;
  statusLoading: boolean;
}

/** The banner that shows whether the local AI is running. */
export function OllamaStatus({ status, statusLoading }: OllamaStatusProps) {
  return (
    <Card className="border-border/60 bg-gradient-to-r from-card via-card to-primary-50/20 dark:to-primary-950/20">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Cpu className="h-5 w-5" />
            </span>
            <div>
              <CardTitle className="text-base font-semibold">Local Ollama Runtime</CardTitle>
              <CardDescription className="text-xs">
                {status?.baseUrl || "http://localhost:11434"}
              </CardDescription>
            </div>
          </div>
          {statusLoading ? (
            <Badge variant="outline" className="animate-pulse">Checking runtime...</Badge>
          ) : status?.running ? (
            <Badge className="bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-400">
              <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" /> Ollama Active
            </Badge>
          ) : (
            <Badge variant="error" className="flex items-center gap-1.5">
              <AlertCircle className="h-3.5 w-3.5" /> Ollama Offline
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-3">
          <div className="rounded-lg border border-border/60 bg-background/50 p-3">
            <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Text & RAG Model</span>
            <p className="mt-1 font-semibold text-foreground text-sm flex items-center justify-between">
              <span>{status?.config.textModel || "gemma3:4b"}</span>
              {status?.models.some((m) => m.includes("gemma3")) ? (
                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-normal">Ready</span>
              ) : (
                <span className="text-xs text-amber-600 dark:text-amber-400 font-normal">Needs pull</span>
              )}
            </p>
          </div>
          <div className="rounded-lg border border-border/60 bg-background/50 p-3">
            <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Vision AI Model</span>
            <p className="mt-1 font-semibold text-foreground text-sm flex items-center justify-between">
              <span>{status?.config.visionModel || "qwen2.5vl:3b"}</span>
              {status?.models.some((m) => m.includes("qwen2.5vl")) ? (
                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-normal">Ready</span>
              ) : (
                <span className="text-xs text-amber-600 dark:text-amber-400 font-normal">Needs pull</span>
              )}
            </p>
          </div>
          <div className="rounded-lg border border-border/60 bg-background/50 p-3">
            <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Embedding Model</span>
            <p className="mt-1 font-semibold text-foreground text-sm flex items-center justify-between">
              <span>{status?.config.embeddingModel || "nomic-embed-text"}</span>
              {status?.models.some((m) => m.includes("nomic-embed-text")) ? (
                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-normal">Ready</span>
              ) : (
                <span className="text-xs text-amber-600 dark:text-amber-400 font-normal">Needs pull</span>
              )}
            </p>
          </div>
        </div>

        {status && !status.running && (
          <div className="mt-4 rounded-lg bg-destructive/10 p-3.5 text-xs text-destructive flex items-start gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Ollama is not running locally</p>
              <p className="mt-0.5 text-muted-foreground">
                Start Ollama by running <code className="rounded bg-muted px-1.5 py-0.5 text-foreground">ollama serve</code> in your terminal.
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
