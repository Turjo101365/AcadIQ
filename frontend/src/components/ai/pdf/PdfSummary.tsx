import type { Dispatch, SetStateAction } from "react";
import type { PdfSummaryResult } from "../../../services/aiService";
import type { UseMutationResult } from "@tanstack/react-query";
import { BookOpen, Loader2, RefreshCw, Sparkles } from "lucide-react";
import { Button } from "../../ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../ui/card";
import { SUMMARY_TYPES } from "./options";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../ui/select";
import { apiErrorMessage } from "../../../services/api";

interface PdfSummaryProps {
  keyPoints: string[];
  setSummaryType: Dispatch<SetStateAction<string>>;
  summarizeMutation: UseMutationResult<PdfSummaryResult, Error, void, unknown>;
  summaryText: string | null;
  summaryType: string;
}

/** The column with the summary of a document. */
export function PdfSummary({ keyPoints, setSummaryType, summarizeMutation, summaryText, summaryType }: PdfSummaryProps) {
  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" /> Document Summary
          </CardTitle>
          <div className="flex items-center gap-2">
            <Select value={summaryType} onValueChange={setSummaryType}>
              <SelectTrigger className="h-8 w-44 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SUMMARY_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value} className="text-xs">
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              size="sm"
              className="h-8 text-xs"
              onClick={() => summarizeMutation.mutate()}
              disabled={summarizeMutation.isPending}
            >
              {summarizeMutation.isPending ? (
                <>
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> Generating...
                </>
              ) : (
                <>
                  <RefreshCw className="mr-1.5 h-3.5 w-3.5" /> Generate
                </>
              )}
            </Button>
          </div>
        </div>
        <CardDescription className="text-xs">
          AI synthesis powered by Gemma 3 across document sections.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 space-y-4">
        {summarizeMutation.isError && (
          <div className="rounded-lg bg-destructive/10 p-3 text-xs text-destructive">
            {apiErrorMessage(summarizeMutation.error, "Failed to generate summary")}
          </div>
        )}

        {summaryText ? (
          <div className="space-y-4">
            {keyPoints.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                  Key Points & Takeaways
                </h4>
                <div className="space-y-1.5">
                  {keyPoints.map((point, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs rounded-md bg-muted/30 p-2 border border-border/40">
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[10px] font-bold text-primary">
                        {idx + 1}
                      </span>
                      <span className="text-foreground">{point}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Full Synthesis
              </h4>
              <div className="rounded-lg border border-border/60 bg-card p-4 text-xs leading-relaxed text-foreground whitespace-pre-wrap max-h-96 overflow-y-auto scrollbar-thin">
                {summaryText}
              </div>
            </div>
          </div>
        ) : (
          <div className="py-16 text-center text-xs text-muted-foreground">
            <BookOpen className="mx-auto h-8 w-8 opacity-40 mb-2" />
            <p>Click "Generate" to create a structured summary of this document.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
