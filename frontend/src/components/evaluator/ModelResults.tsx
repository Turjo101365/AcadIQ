import type { ModelEvalResult, ModelVisualSpec, MultiLlmEvaluationResponse } from "./types";
import { Card, CardContent } from "../ui/card";
import { cn } from "../../lib/utils";

interface ModelResultsProps {
  allModelResults: { spec: ModelVisualSpec; data: ModelEvalResult }[];
  result: MultiLlmEvaluationResponse;
}

/** The result of each model. */
export function ModelResults({ allModelResults, result }: ModelResultsProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-5",
        allModelResults.length >= 3 ? "md:grid-cols-2 lg:grid-cols-3" : allModelResults.length === 2 ? "md:grid-cols-2" : "md:max-w-xl"
      )}
    >
      {allModelResults.map(({ spec, data }) => {
        const IconComp = spec.icon;
        return (
          <Card 
            key={spec.id} 
            className={cn(
              "rounded-2xl border transition-all hover:shadow-card flex flex-col justify-between overflow-hidden",
              spec.borderColor
            )}
          >
            <CardContent className="p-5 space-y-4 flex flex-col justify-between h-full">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full border", spec.badgeColor)}>
                    {spec.badge}
                  </span>
                  <IconComp className={cn("w-4 h-4", spec.textColor)} />
                </div>

                <div className="space-y-0.5">
                  <h3 className="font-bold text-sm text-foreground truncate" title={data.name}>
                    {spec.shortName}
                  </h3>
                  <p className="text-[11px] text-muted-foreground font-mono">{spec.params}</p>
                </div>

                {/* Marks & Rubric Score */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-muted/50 border border-border">
                  <div>
                    <div className="text-[10px] uppercase font-semibold text-muted-foreground">Marks</div>
                    <div className={cn("text-base font-extrabold", spec.textColor)}>
                      {data.assigned_marks} / {result.max_marks}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] uppercase font-semibold text-muted-foreground">Rubric</div>
                    <div className="text-base font-bold text-foreground">
                      {data.rubric_score} / 10
                    </div>
                  </div>
                </div>

                {/* Mini Rubric Chips */}
                <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                  <div className="p-1.5 rounded-lg bg-background border border-border flex justify-between">
                    <span className="text-muted-foreground">Concept:</span>
                    <span className="font-bold text-foreground">{data.rubric_breakdown?.conceptual_accuracy ?? 0}</span>
                  </div>
                  <div className="p-1.5 rounded-lg bg-background border border-border flex justify-between">
                    <span className="text-muted-foreground">Depth:</span>
                    <span className="font-bold text-foreground">{data.rubric_breakdown?.completeness ?? 0}</span>
                  </div>
                  <div className="p-1.5 rounded-lg bg-background border border-border flex justify-between">
                    <span className="text-muted-foreground">Clarity:</span>
                    <span className="font-bold text-foreground">{data.rubric_breakdown?.clarity ?? 0}</span>
                  </div>
                  <div className="p-1.5 rounded-lg bg-background border border-border flex justify-between">
                    <span className="text-muted-foreground">Terms:</span>
                    <span className="font-bold text-foreground">{data.rubric_breakdown?.terminology ?? 0}</span>
                  </div>
                </div>

                {/* Feedback Justification */}
                <div className="space-y-1 pt-1">
                  <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                    Evaluation Rationale
                  </div>
                  <div className="p-3 rounded-xl bg-background border border-border text-[11px] text-muted-foreground leading-relaxed max-h-36 overflow-y-auto scrollbar-thin">
                    {data.feedback}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
