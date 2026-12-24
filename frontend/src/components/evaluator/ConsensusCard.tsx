import type { Dispatch, SetStateAction } from "react";
import type { MultiLlmEvaluationResponse } from "./types";
import { AlertTriangle, Award, BarChart3, BrainCircuit, CheckCircle2, FileText, LayoutGrid, Lightbulb, ShieldCheck, TableProperties } from "lucide-react";
import { Badge } from "../ui/badge";
import { Card, CardContent } from "../ui/card";
import { cn } from "../../lib/utils";

interface ConsensusCardProps {
  activeTab: "cards" | "matrix";
  currentMarks: number;
  currentPercentage: number;
  getGradeBadge: (percentage: number) => { label: string; variant: "success" } | { label: string; variant: "default" } | { label: string; variant: "secondary" } | { label: string; variant: "warning" } | { label: string; variant: "error" };
  juryLabel: string;
  juryMode: "multi-model" | "single-model" | "heuristic" | undefined;
  modelAnswer: string;
  referenceFile: File | null;
  referenceMode: "text" | "file";
  result: MultiLlmEvaluationResponse;
  setActiveTab: Dispatch<SetStateAction<"cards" | "matrix">>;
  studentAnswer: string;
  studentFile: File | null;
  studentMode: "text" | "file";
}

/** The card with the agreed mark. */
export function ConsensusCard({
  activeTab,
  currentMarks,
  currentPercentage,
  getGradeBadge,
  juryLabel,
  juryMode,
  modelAnswer,
  referenceFile,
  referenceMode,
  result,
  setActiveTab,
  studentAnswer,
  studentFile,
  studentMode,
}: ConsensusCardProps) {
  return (
    <Card className="shadow-card">
      <CardContent className="p-6 md:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-border">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-primary" /> {juryLabel}
              </span>
              {juryMode === 'heuristic' && (
                <Badge variant="error" className="gap-1">
                  <AlertTriangle className="w-3 h-3" /> No AI juror responded — not a grade
                </Badge>
              )}
              {juryMode === 'single-model' && (
                <Badge variant="warning" className="gap-1">
                  <AlertTriangle className="w-3 h-3" /> One juror only — no cross-check
                </Badge>
              )}
              {(referenceFile || result.reference_answer || modelAnswer) && (
                <span className="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full bg-muted border border-border text-muted-foreground">
                  <FileText className="w-3 h-3 text-success" />
                  <span>Scheme: <strong className="text-foreground">{referenceMode === 'file' && referenceFile ? referenceFile.name : 'Custom Rubric Text'}</strong></span>
                </span>
              )}
              {(studentFile || result.student_answer || studentAnswer) && (
                <span className="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full bg-muted border border-border text-muted-foreground">
                  <BrainCircuit className="w-3 h-3 text-primary" />
                  <span>Student Script: <strong className="text-foreground">{studentMode === 'file' && studentFile ? studentFile.name : 'Written Answer'}</strong></span>
                </span>
              )}
              {juryMode === 'multi-model' && (
                result.consensus.has_high_discrepancy ? (
                  <Badge variant="warning" className="gap-1">
                    <AlertTriangle className="w-3 h-3" /> Jurors disagree by {result.consensus.variance_percentage}%
                  </Badge>
                ) : (
                  <Badge variant="success" className="gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Jurors agree (Δ {result.consensus.variance_percentage}%)
                  </Badge>
                )
              )}
              {result.privacy && Object.keys(result.privacy.pii_redactions).length > 0 && (
                <Badge variant="outline" className="gap-1" title={JSON.stringify(result.privacy.pii_redactions)}>
                  <ShieldCheck className="w-3 h-3" /> {Object.values(result.privacy.pii_redactions).reduce((a, b) => a + b, 0)} PII item(s) redacted before AI
                </Badge>
              )}
              {result.jury?.failed && result.jury.failed.length > 0 && (
                <div className="w-full mt-1.5 rounded-lg border border-warning-border bg-warning-bg/40 p-2.5 text-xs text-warning flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Juror Notification: </span>
                    {result.jury.failed.map((f, i) => (
                      <span key={i}>
                        Model <strong className="font-semibold">{f.name}</strong> was unavailable ({f.error}).{' '}
                      </span>
                    ))}
                    <span>Consensus computed from responding juror(s).</span>
                  </div>
                </div>
              )}
            </div>

            <div className="text-2xl md:text-3xl font-extrabold text-foreground flex items-center gap-2.5 tracking-tight">
              <Award className="w-7 h-7 text-warning" />
              Assigned Mark:{' '}
              <span className="text-primary font-black">
                {currentMarks}
              </span>{' '}
              <span className="text-lg font-normal text-muted-foreground">/ {result.max_marks} Marks ({currentPercentage}%)</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Badge 
              variant={getGradeBadge(currentPercentage).variant} 
              className="text-sm px-3.5 py-1.5 font-bold"
            >
              {getGradeBadge(currentPercentage).label}
            </Badge>
            <div className="text-right px-4 py-2 rounded-xl bg-muted/60 border border-border">
              <div className="text-2xl font-black text-primary">
                {result.consensus.rubric_overall_score} <span className="text-xs font-normal text-muted-foreground">/ 10</span>
              </div>
              <div className="text-[10px] uppercase font-semibold text-muted-foreground">
                Consensus Rubric
              </div>
            </div>
          </div>
        </div>

        {/* Rubric Breakdown Progress Bars */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="text-xs font-bold uppercase text-muted-foreground tracking-wider flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-primary" /> Criterion Rubric Breakdown (mean of responding jurors)
            </h3>

            {/* View mode toggle: Cards vs Matrix */}
            <div className="inline-flex items-center rounded-lg border border-border bg-muted p-1 text-muted-foreground">
              <button
                type="button"
                onClick={() => setActiveTab('cards')}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition cursor-pointer",
                  activeTab === 'cards'
                    ? "bg-background text-foreground shadow-sm font-semibold"
                    : "hover:text-foreground"
                )}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                Model Cards
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('matrix')}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition cursor-pointer",
                  activeTab === 'matrix'
                    ? "bg-background text-foreground shadow-sm font-semibold"
                    : "hover:text-foreground"
                )}
              >
                <TableProperties className="w-3.5 h-3.5" />
                Score Matrix
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { label: 'Conceptual Accuracy (40%)', score: result.consensus.rubric_breakdown.conceptual_accuracy, color: 'bg-primary-700' },
              { label: 'Completeness & Depth (30%)', score: result.consensus.rubric_breakdown.completeness, color: 'bg-primary-600' },
              { label: 'Clarity & Structure (15%)', score: result.consensus.rubric_breakdown.clarity, color: 'bg-primary-500' },
              { label: 'Academic Terminology (15%)', score: result.consensus.rubric_breakdown.terminology, color: 'bg-primary-400' },
            ].map((item, idx) => (
              <div key={idx} className="bg-muted/40 border border-border rounded-xl p-3.5 space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-foreground">{item.label}</span>
                  <span className="text-primary font-bold">{item.score} / 10</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2 overflow-hidden border border-border/40">
                  <div 
                    className={`h-2 rounded-full ${item.color} transition-all duration-1000`} 
                    style={{ width: `${(item.score / 10) * 100}%` }} 
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Jury Consensus Recommendation */}
        <div className="p-4 rounded-xl bg-primary-50/50 dark:bg-primary-950/20 border border-primary-200 dark:border-primary-900/40 text-xs sm:text-small text-foreground flex items-start gap-3">
          <Lightbulb className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <span className="font-semibold text-primary">Recommendation: </span>
            {result.consensus.recommendation}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
