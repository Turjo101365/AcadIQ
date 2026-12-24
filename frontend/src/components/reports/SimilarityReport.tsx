import { GitCompareArrows } from "lucide-react";
import ScoreHero from "./ScoreHero";
import ReportSection from "./ReportSection";
import AcademicMemoryAlert from "./AcademicMemoryAlert";
import SimilarityMatchTable from "./SimilarityMatchTable";
import { DecisionContractCard } from "./DecisionContractCard";
import { RetrievalProvenanceStrip } from "./RetrievalProvenanceStrip";
import { QuestionSimilarityResult } from "../../types";
import { ResolvedQuestion } from "./reportQuestions";

export function SimilarityReport({
  result,
  questionLookup,
}: {
  result: QuestionSimilarityResult;
  questionLookup: Map<number, ResolvedQuestion>;
}) {
  const topMatch = result.matches.slice().sort((a, b) => b.similarityPercentage - a.similarityPercentage)[0];
  const current = topMatch ? questionLookup.get(topMatch.currentQuestionId) : undefined;
  const previous = topMatch ? questionLookup.get(topMatch.previousQuestionId) : undefined;

  return (
    <>
      <ScoreHero
        score={100 - result.overallDuplicationPercentage}
        title="Question Originality Score"
        subtitle="AI-generated assessment"
      />
      <DecisionContractCard explanation={result.explanation} />
      {topMatch && (
        <AcademicMemoryAlert
          currentQuestionText={current?.text ?? `Question #${topMatch.currentQuestionId}`}
          previousQuestionText={previous?.text ?? `Question #${topMatch.previousQuestionId}`}
          previousPaperLabel={previous?.paperLabel ?? "a previous paper"}
          similarityPercentage={topMatch.similarityPercentage}
          recommendation={result.recommendation}
        />
      )}
      <ReportSection
        icon={GitCompareArrows}
        title="Question similarity matches"
        explanation="Questions flagged as duplicate, conceptually similar, or repeated patterns against a previous paper."
      >
        {result.retrieval && <RetrievalProvenanceStrip retrieval={result.retrieval} />}
        <SimilarityMatchTable matches={result.matches} />
      </ReportSection>
    </>
  );
}
