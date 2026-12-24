import { Badge } from "../ui/badge";
import { BrainCircuit, Cpu, Layers, Scale, ShieldCheck, Sparkles } from "lucide-react";

interface HowItWorksProps {
  showJuryInfo: boolean;
}

/** The banner that explains the evaluation. */
export function HowItWorks({ showJuryInfo }: HowItWorksProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-card via-card to-primary-50/40 dark:to-primary-950/20 p-5 md:p-6 shadow-card">
      <BrainCircuit className="absolute -right-8 -bottom-8 w-52 h-52 text-primary/5 dark:text-primary/10 pointer-events-none" />

      <div className="relative z-10 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="outline" className="gap-1.5 border-primary/20 bg-primary/5 text-primary">
            <ShieldCheck className="h-3.5 w-3.5" /> Independent cross-check, faculty decides
          </Badge>
          <span className="text-xs text-muted-foreground font-medium">
            Jurors are queried in parallel
          </span>
        </div>

        <p className="text-xs sm:text-small text-muted-foreground max-w-3xl leading-relaxed">
          Each answer is scored on four rubric criteria by two models from different vendors. Their marks are
          averaged into a consensus, and any disagreement above 15% of the available marks is flagged for review.
          If only one model responds you see a single opinion; if none do, a clearly labelled word-overlap
          estimate is shown instead of a grade.
        </p>

        {/* Rubric criteria the jurors score */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          {[
            { label: 'Conceptual accuracy', weight: '40%', text: 'Are the core ideas correct?', icon: BrainCircuit },
            { label: 'Completeness', weight: '30%', text: 'How much of the reference is covered?', icon: Layers },
            { label: 'Clarity & structure', weight: '15%', text: 'Is the answer organised and unambiguous?', icon: Sparkles },
            { label: 'Terminology', weight: '15%', text: 'Is domain vocabulary used precisely?', icon: Cpu },
          ].map((c) => (
            <div
              key={c.label}
              className="rounded-xl border border-border bg-background/70 backdrop-blur p-3.5 space-y-1.5 dark:bg-card/70"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-primary/30 bg-primary/5 text-primary">
                  Weight {c.weight}
                </span>
                <c.icon className="w-4 h-4 text-primary" />
              </div>
              <div className="font-semibold text-xs text-foreground">{c.label}</div>
              <div className="text-[11px] text-muted-foreground leading-tight">{c.text}</div>
            </div>
          ))}
        </div>

        {showJuryInfo && (
          <div className="mt-4 p-4 md:p-5 rounded-xl bg-muted/40 border border-border text-xs space-y-3 animate-in fade-in duration-200">
            <h4 className="font-bold text-sm text-foreground flex items-center gap-2">
              <Scale className="w-4 h-4 text-primary" /> How the consensus is formed
            </h4>
            <ol className="list-decimal space-y-1.5 pl-5 text-muted-foreground leading-relaxed">
              <li>The question, your reference answer and the student answer are sent to two models configured on the server (primary and secondary vendor).</li>
              <li>Each returns 0–10 scores per criterion plus written feedback. Marks are derived from the weighted rubric, never taken on trust from the model.</li>
              <li>The consensus is the mean of the responding jurors. If they differ by more than 15% of the max marks, the result is flagged <strong className="text-foreground">Faculty review required</strong>.</li>
              <li>Every juror that actually answered is listed below with its own rationale, so you can see <em>why</em> they agree or disagree.</li>
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
