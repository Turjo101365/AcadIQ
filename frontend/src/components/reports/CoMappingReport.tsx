import { Target, Sparkles, ListChecks } from "lucide-react";
import ScoreHero from "./ScoreHero";
import ReportSection from "./ReportSection";
import CoMappingTable from "./CoMappingTable";
import RecommendationCard from "./RecommendationCard";
import CoCoverageChart from "../analytics/CoCoverageChart";
import { DecisionContractCard } from "./DecisionContractCard";
import { CoMappingResult } from "../../types";

export function CoMappingReport({ result }: { result: CoMappingResult }) {
  const outcomePoints = Object.entries(result.coverage).map(([outcome, percentage]) => ({ outcome, percentage }));

  return (
    <>
      <ScoreHero score={result.qualityScore} title="CO Mapping Quality Score" subtitle="AI-generated assessment" />
      <DecisionContractCard explanation={result.explanation} />
      <ReportSection
        icon={Target}
        title="CO coverage"
        explanation="Percentage of exam evidence supporting each declared course outcome."
      >
        <div className="h-56">
          <CoCoverageChart data={outcomePoints} />
        </div>
      </ReportSection>
      <ReportSection
        icon={Sparkles}
        title="Question-to-outcome mapping"
        explanation="Every mapping includes AcadIQ's reasoning — not just a strength label."
      >
        <CoMappingTable mappings={result.mappings} />
        {result.unmappedQuestionIds.length > 0 && (
          <p className="mt-3 text-xs text-muted-foreground">
            {result.unmappedQuestionIds.length} question(s) could not be mapped to any course outcome:{" "}
            {result.unmappedQuestionIds.map((id) => `#${id}`).join(", ")}
          </p>
        )}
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
