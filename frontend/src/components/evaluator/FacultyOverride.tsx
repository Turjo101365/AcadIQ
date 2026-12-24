import type { Dispatch, SetStateAction } from "react";
import type { MultiLlmEvaluationResponse } from "./types";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
import { Check, CheckCircle2, Copy, SlidersHorizontal } from "lucide-react";
import { cn } from "../../lib/utils";

interface FacultyOverrideProps {
  copiedFeedback: boolean;
  currentMarks: number;
  handleCopySummary: () => void;
  handleSaveMarks: () => void;
  result: MultiLlmEvaluationResponse;
  savedSuccess: boolean;
  setOverrideMarks: Dispatch<SetStateAction<number | null>>;
}

/** The bar where the teacher sets the final mark. */
export function FacultyOverride({
  copiedFeedback,
  currentMarks,
  handleCopySummary,
  handleSaveMarks,
  result,
  savedSuccess,
  setOverrideMarks,
}: FacultyOverrideProps) {
  return (
    <Card className="shadow-card">
      <CardContent className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
            <SlidersHorizontal className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-foreground">Faculty Mark Override & Official Approval</h4>
            <p className="text-xs text-muted-foreground">Adjust consensus marks if needed before committing grade to student gradebook.</p>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopySummary}
            className="gap-1.5 cursor-pointer text-xs"
            title="Copy full consensus and rubric breakdown to clipboard"
          >
            {copiedFeedback ? (
              <>
                <Check className="w-3.5 h-3.5 text-success" />
                <span className="text-success font-semibold">Summary Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-primary" />
                <span>Copy Evaluation Summary</span>
              </>
            )}
          </Button>

          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-muted-foreground">Grade:</span>
            <input
              type="number"
              step="0.5"
              min="0"
              max={result.max_marks}
              value={currentMarks}
              onChange={(e) => setOverrideMarks(Number(e.target.value))}
              className="w-20 bg-background border border-input rounded-lg px-2.5 py-2 text-sm text-center font-extrabold text-primary focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <span className="text-xs text-muted-foreground font-semibold">/ {result.max_marks}</span>
          </div>

          <Button
            onClick={handleSaveMarks}
            variant={savedSuccess ? 'default' : 'secondary'}
            className={cn(
              "font-semibold text-xs transition gap-1.5 cursor-pointer",
              savedSuccess && "bg-success hover:bg-success/90 text-white"
            )}
          >
            {savedSuccess ? (
              <>
                <Check className="w-4 h-4" /> Grade Committed!
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" /> Commit Final Grade
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
