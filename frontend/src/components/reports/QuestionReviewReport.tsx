import { Brain, ListChecks } from "lucide-react";
import ScoreHero from "./ScoreHero";
import ReportSection from "./ReportSection";
import QuestionReviewTable from "./QuestionReviewTable";
import RecommendationCard from "./RecommendationCard";
import { DecisionContractCard } from "./DecisionContractCard";
import { QuestionReviewResult } from "../../types";

export function QuestionReviewReport({ result, reportId }: { result: QuestionReviewResult; reportId: number }) {
  return (
    <>
      <ScoreHero score={result.qualityScore} title="Question Quality Score" subtitle="AI-generated assessment" />
      <DecisionContractCard explanation={result.explanation} />
      <ReportSection
        icon={Brain}
        title="Per-question clarity review"
        explanation="Each question's clarity, Bloom level, and any AI-suggested rewrite. Your thumbs and Bloom corrections are stored as human labels."
      >
        <QuestionReviewTable questions={result.questions} reportId={reportId} />
      </ReportSection>
      <ReportSection icon={ListChecks} title="AI recommendations" explanation="Evidence-based suggestions faculty can act on.">
        <div className="flex flex-col gap-3">
          {result.recommendations.map((rec, i) => (
            <RecommendationCard key={i} index={i} message={rec.message} priority={rec.priority} />
          ))}
        </div>
      </ReportSection>
    </>
  );
}
