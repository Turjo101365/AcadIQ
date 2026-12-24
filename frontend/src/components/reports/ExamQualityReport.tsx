import { BookOpenCheck, Scale, Brain, Target, Sparkles, History, ListChecks, GitCompareArrows, Gauge } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "../ui/button";
import ExamReportHero from "./ExamReportHero";
import ReportSection from "./ReportSection";
import SectionNav from "./SectionNav";
import DifficultyBalance from "./DifficultyBalance";
import ScoreExplanationPanel from "./ScoreExplanationPanel";
import AcademicMemoryAlert from "./AcademicMemoryAlert";
import ExplainableAIInsightCard from "./ExplainableAIInsightCard";
import CoMappingTable from "./CoMappingTable";
import RecommendationCard from "./RecommendationCard";
import TopicCoverageTable from "./TopicCoverageTable";
import SimilarityMatchTable from "./SimilarityMatchTable";
import OutcomeMappingTable from "./OutcomeMappingTable";
import MarksDistributionChart from "../analytics/MarksDistributionChart";
import DifficultyDistributionChart from "../analytics/DifficultyDistributionChart";
import CoCoverageChart from "../analytics/CoCoverageChart";
import { Progress } from "../ui/progress";
import { Badge } from "../ui/badge";
import { bloomLabel } from "../../lib/format";
import { deriveScoreFactors, difficultyBucketBreakdown } from "../../lib/insights";
import { ExamQualityResult, QuestionSimilarityResult, CoMappingResult } from "../../types";
import { ResolvedQuestion } from "./reportQuestions";

const SECTIONS = [
  { id: "topic-coverage", label: "Topic Coverage", icon: BookOpenCheck },
  { id: "difficulty-analysis", label: "Difficulty Analysis", icon: Scale },
  { id: "bloom-taxonomy", label: "Bloom Taxonomy", icon: Brain },
  { id: "academic-memory", label: "Academic Memory", icon: History },
  { id: "co-coverage", label: "CO Coverage", icon: Target },
  { id: "explainable-ai", label: "Explainable AI", icon: Sparkles },
  { id: "recommendations", label: "Recommendations", icon: ListChecks },
];

export function ExamQualityReport({
  result,
  similarity,
  coMapping,
  questionLookup,
}: {
  result: ExamQualityResult;
  similarity?: QuestionSimilarityResult;
  coMapping?: CoMappingResult;
  questionLookup: Map<number, ResolvedQuestion>;
}) {
  const totalQuestions = result.bloomDistribution.reduce((sum, b) => sum + b.questionCount, 0);
  const totalMarks = result.marksDistribution.reduce((sum, m) => sum + m.marks, 0);
  const topicsAssessed = result.topicCoverage.length;
  const highPriorityFlags =
    result.recommendations.filter((r) => r.priority === "HIGH").length +
    (similarity?.matches.filter((m) => m.similarityPercentage >= 75).length ?? 0);

  const coveredCount = result.topicCoverage.filter((t) => t.coveredInExam).length;
  const coveragePct = topicsAssessed > 0 ? Math.round((coveredCount / topicsAssessed) * 100) : 0;

  const outcomePoints = coMapping
    ? Object.entries(coMapping.coverage).map(([outcome, percentage]) => ({ outcome, percentage }))
    : result.learningOutcomeAlignment.map((o) => ({ outcome: o.outcome, percentage: o.addressed ? 100 : 0 }));
  const outcomesPct =
    outcomePoints.length > 0
      ? Math.round(outcomePoints.reduce((sum, o) => sum + o.percentage, 0) / outcomePoints.length)
      : 0;

  const scoreFactors = deriveScoreFactors(result, coMapping, similarity);

  const buckets = difficultyBucketBreakdown(result.bloomDistribution);
  const bloomResult = buckets.Easy > 55 ? "Recall-heavy" : buckets.Hard >= 15 ? "Higher-order weighted" : "Balanced";

  const topMatches = (similarity?.matches ?? []).slice().sort((a, b) => b.similarityPercentage - a.similarityPercentage).slice(0, 2);
  const weakestOutcome = outcomePoints.length > 0 ? outcomePoints.reduce((min, o) => (o.percentage < min.percentage ? o : min)) : undefined;
  const weakestMapping = coMapping?.mappings.find((m) => m.courseOutcome === weakestOutcome?.outcome);

  return (
    <>
      <ExamReportHero
        score={result.overallScore}
        totalQuestions={totalQuestions}
        totalMarks={totalMarks}
        topicsAssessed={topicsAssessed}
        highPriorityFlags={highPriorityFlags}
      />

      <ScoreExplanationPanel factors={scoreFactors} />

      <SectionNav items={SECTIONS} />

      <div id="topic-coverage" className="scroll-mt-20">
        <ReportSection
          icon={BookOpenCheck}
          title="Topic coverage intelligence"
          explanation="How exam questions map onto syllabus topics, weighted by marks."
        >
          <div className="mb-5 flex items-center gap-3">
            <Progress value={coveragePct} tone={coveragePct >= 75 ? "success" : coveragePct >= 50 ? "warning" : "error"} className="h-2.5" />
            <span className="w-28 shrink-0 text-right text-small font-semibold text-foreground">
              {coveredCount}/{topicsAssessed} topics
            </span>
          </div>
          <TopicCoverageTable data={result.topicCoverage} />
          <div className="mt-6 h-64 border-t border-border pt-6">
            <p className="mb-3 text-small font-medium text-muted-foreground">Marks weight by topic</p>
            <MarksDistributionChart data={result.marksDistribution} />
          </div>
        </ReportSection>
      </div>

      <div id="difficulty-analysis" className="scroll-mt-20">
        <ReportSection
          icon={Scale}
          title="Difficulty analysis"
          explanation="Question share across Easy, Medium, and Hard cognitive demand — not concentrated in recall."
        >
          <DifficultyBalance data={result.bloomDistribution} />
        </ReportSection>
      </div>

      <div id="bloom-taxonomy" className="scroll-mt-20">
        <ReportSection
          icon={Brain}
          title="Bloom's taxonomy analysis"
          explanation="Question share and marks allocated at each of the six cognitive levels."
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="h-72">
              <DifficultyDistributionChart data={result.bloomDistribution} />
            </div>
            <div className="flex flex-col justify-center gap-2.5">
              {result.bloomDistribution.map((b) => (
                <div key={b.level} className="flex items-center justify-between rounded-md border border-border px-3 py-2">
                  <span className="text-small font-medium text-foreground">{bloomLabel(b.level)}</span>
                  <span className="text-xs text-muted-foreground">
                    {b.questionCount} questions · {b.marksAllocated} marks
                  </span>
                  <Badge variant="outline">{Math.round(b.percentage)}%</Badge>
                </div>
              ))}
            </div>
          </div>
        </ReportSection>
      </div>

      <div id="academic-memory" className="scroll-mt-20">
        <ReportSection
          icon={History}
          title="Academic memory alert"
          explanation="Questions checked against this course's question history for duplication or repeated patterns."
        >
          {similarity ? (
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <Progress
                  value={100 - similarity.overallDuplicationPercentage}
                  tone={similarity.overallDuplicationPercentage <= 20 ? "success" : similarity.overallDuplicationPercentage <= 40 ? "warning" : "error"}
                  className="h-2.5"
                />
                <span className="w-36 shrink-0 text-right text-small font-semibold text-foreground">
                  {similarity.overallDuplicationPercentage}% duplication
                </span>
              </div>

              {topMatches.map((m, i) => {
                const current = questionLookup.get(m.currentQuestionId);
                const previous = questionLookup.get(m.previousQuestionId);
                return (
                  <AcademicMemoryAlert
                    key={i}
                    currentQuestionText={current?.text ?? `Question #${m.currentQuestionId}`}
                    previousQuestionText={previous?.text ?? `Question #${m.previousQuestionId}`}
                    previousPaperLabel={previous?.paperLabel ?? "a previous paper"}
                    similarityPercentage={m.similarityPercentage}
                    recommendation={i === 0 ? similarity.recommendation : undefined}
                  />
                );
              })}

              <SimilarityMatchTable matches={similarity.matches} />
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border bg-muted/40 px-6 py-10 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-50 dark:bg-primary-950/70">
                <History className="h-6 w-6 text-primary" strokeWidth={1.75} />
              </div>
              <div className="max-w-sm">
                <p className="text-body font-semibold text-foreground">No academic memory check run for this course yet</p>
                <p className="mt-1 text-small text-muted-foreground">
                  Compare this paper against a previous semester's exam from Academic Memory to detect duplicate or
                  repeated questions.
                </p>
              </div>
              <Button asChild size="sm" className="mt-1">
                <Link to="/question-memory">Go to Academic Memory</Link>
              </Button>
            </div>
          )}
        </ReportSection>
      </div>

      <div id="co-coverage" className="scroll-mt-20">
        <ReportSection
          icon={Target}
          title="CO coverage analysis"
          explanation="Whether each course outcome is meaningfully addressed by this exam, and how strongly."
        >
          <div className="mb-5 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <Progress value={outcomesPct} tone={outcomesPct >= 75 ? "success" : outcomesPct >= 50 ? "warning" : "error"} className="h-2.5" />
              <span className="w-36 shrink-0 text-right text-small font-semibold text-foreground">
                {outcomesPct}% average coverage
              </span>
            </div>
            {outcomePoints.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {outcomePoints.map((op) => (
                  <div key={op.outcome} className="flex items-center gap-2 rounded-md border border-border bg-card px-2.5 py-1.5">
                    <span className="text-small font-medium text-foreground">{op.outcome}:</span>
                    <Badge variant={op.percentage >= 75 ? "success" : op.percentage >= 50 ? "warning" : "error"}>{Math.round(op.percentage)}%</Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="h-56">
            <CoCoverageChart data={outcomePoints} />
          </div>
          {coMapping ? (
            <div className="mt-6 border-t border-border pt-6">
              <CoMappingTable mappings={coMapping.mappings} />
              {coMapping.unmappedQuestionIds.length > 0 && (
                <p className="mt-3 text-xs text-muted-foreground">
                  {coMapping.unmappedQuestionIds.length} question(s) could not be mapped to any course outcome:{" "}
                  {coMapping.unmappedQuestionIds.map((id) => `#${id}`).join(", ")}
                </p>
              )}
            </div>
          ) : (
            <div className="mt-6 border-t border-border pt-6">
              <OutcomeMappingTable data={result.learningOutcomeAlignment} />
              <div className="mt-3 flex items-center justify-between rounded-md border border-dashed border-border bg-muted/40 px-4 py-3">
                <p className="text-small text-muted-foreground">
                  Run CO Mapping for question-level strength grading and reasoning.
                </p>
                <Button asChild size="sm" variant="outline">
                  <Link to="/upload">Run CO Mapping</Link>
                </Button>
              </div>
            </div>
          )}
        </ReportSection>
      </div>

      <div id="explainable-ai" className="scroll-mt-20">
        <ReportSection
          icon={Sparkles}
          title="Explainable AI panel"
          explanation="Every AI decision on this page shows its confidence and its reasoning — never a bare number."
        >
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
             <ExplainableAIInsightCard
               icon={Gauge}
               label="Overall AI decision"
               result={result.explanation.decision}
               confidence={result.explanation.confidence}
               tone={result.overallScore >= 75 ? "success" : result.overallScore >= 50 ? "warning" : "error"}
               reasoning={result.explanation.reason}
               considered={scoreFactors.map((f) => f.label)}
            />

            <ExplainableAIInsightCard
              icon={Brain}
              label="Cognitive difficulty"
              result={bloomResult}
               confidence={result.explanation.confidence}
              tone={bloomResult === "Balanced" ? "success" : "warning"}
              reasoning={`${Math.round(buckets.Easy)}% Easy, ${Math.round(buckets.Medium)}% Medium, ${Math.round(buckets.Hard)}% Hard — classified from each question's Bloom level.`}
              considered={result.bloomDistribution.map((b) => `${bloomLabel(b.level)}: ${Math.round(b.percentage)}%`)}
            />

            <ExplainableAIInsightCard
              icon={Target}
              label="CO coverage"
              result={weakestOutcome ? `${weakestOutcome.outcome} weakest (${Math.round(weakestOutcome.percentage)}%)` : "All outcomes covered"}
               confidence={coMapping?.explanation.confidence ?? result.explanation.confidence}
              tone={weakestOutcome && weakestOutcome.percentage < 50 ? "error" : "success"}
              reasoning={
                weakestMapping?.rationale ??
                (coMapping
                  ? "Every mapped question was checked against each declared course outcome."
                  : "Derived from whether at least one question addresses each outcome — run CO Mapping for per-question reasoning.")
              }
            />

            <ExplainableAIInsightCard
              icon={GitCompareArrows}
              label="Originality"
              result={similarity ? `${100 - similarity.overallDuplicationPercentage}% original` : "Not yet assessed"}
               confidence={similarity?.explanation.confidence ?? 0}
              tone={!similarity ? "neutral" : similarity.overallDuplicationPercentage <= 20 ? "success" : "error"}
              reasoning={
                similarity
                  ? similarity.recommendation
                  : "Run an Academic Memory check against a previous paper to assess originality."
              }
            />
          </div>
        </ReportSection>
      </div>

      <div id="recommendations" className="scroll-mt-20">
        <ReportSection
          icon={ListChecks}
          title="AI recommendations"
          explanation="Evidence-based suggestions faculty can act on — AcadIQ does not make the final call."
        >
          <div className="flex flex-col gap-3">
            {result.recommendations.map((rec, i) => (
              <RecommendationCard key={i} index={i} message={rec.message} priority={rec.priority} />
            ))}
          </div>
        </ReportSection>
      </div>
    </>
  );
}
