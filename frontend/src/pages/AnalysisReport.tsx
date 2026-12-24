import { useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  BookOpenCheck,
  Brain,
  Target,
  GitCompareArrows,
  Sparkles,
  ListChecks,
  Download,
  Loader2,
} from "lucide-react";
import { useReport, useReports } from "../hooks/useReports";
import { useCourse } from "../hooks/useCourses";
import { reportService } from "../services/reportService";
import CopilotPanel from "../components/copilot/CopilotPanel";
import PageHeader from "../components/layout/PageHeader";
import { LoadingState } from "../components/ui/loading-state";
import { EmptyState } from "../components/ui/empty-state";
import { Button } from "../components/ui/button";
import ScoreHero from "../components/reports/ScoreHero";
import ReportSection from "../components/reports/ReportSection";
import AcademicMemoryAlert from "../components/reports/AcademicMemoryAlert";
import CoMappingTable from "../components/reports/CoMappingTable";
import QuestionReviewTable from "../components/reports/QuestionReviewTable";
import RecommendationCard from "../components/reports/RecommendationCard";
import SimilarityMatchTable from "../components/reports/SimilarityMatchTable";
import ProvenancePanel from "../components/reports/ProvenancePanel";
import GeneratedPaperReport from "../components/reports/GeneratedPaperReport";
import CoCoverageChart from "../components/analytics/CoCoverageChart";
import { Badge } from "../components/ui/badge";
import { formatDateTime, reportTypeLabel } from "../lib/format";
import {
  ExamQualityResult,
  QuestionSimilarityResult,
  SyllabusCoverageResult,
  GeneratedPaperResult,
  CoMappingResult,
  QuestionReviewResult,
  AIExplanation,
  AnalysisReport as AnalysisReportRecord,
} from "../types";
import { ResolvedQuestion, buildQuestionLookup } from "../components/reports/reportQuestions";
import { DecisionContractCard } from "../components/reports/DecisionContractCard";
import { RetrievalProvenanceStrip } from "../components/reports/RetrievalProvenanceStrip";
import { ExamQualityReport } from "../components/reports/ExamQualityReport";

const REPORT_ORDER = ["EXAM_QUALITY", "SYLLABUS_COVERAGE", "QUESTION_REVIEW", "CO_MAPPING", "QUESTION_SIMILARITY"];

export default function AnalysisReport() {
  const { id } = useParams<{ id: string }>();
  const { data: report, isLoading, isError } = useReport(id ? Number(id) : null);
  const { data: allReports } = useReports();
  const { data: course } = useCourse(report?.courseId ?? null);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  async function downloadPdf() {
    if (!report) return;
    setDownloading(true);
    setDownloadError(null);
    try {
      const { blob, filename } = await reportService.downloadPdf(report.id);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch {
      setDownloadError("The PDF could not be generated. Please try again.");
    } finally {
      setDownloading(false);
    }
  }

  // Cross-references to the other AI analyses for the same course, so the
  // exam report reads as one complete assessment instead of sending faculty
  // to hunt across separate reports for related evidence.
  const similarity = useMemo(() => {
    if (!report?.courseId) return undefined;
    const match = (allReports ?? []).find(
      (r) => r.reportType === "QUESTION_SIMILARITY" && r.courseId === report.courseId
    );
    return match?.resultJson as unknown as QuestionSimilarityResult | undefined;
  }, [allReports, report?.courseId]);

  const coMapping = useMemo(() => {
    if (!report?.courseId) return undefined;
    const match = (allReports ?? []).find((r) => r.reportType === "CO_MAPPING" && r.courseId === report.courseId);
    return match?.resultJson as unknown as CoMappingResult | undefined;
  }, [allReports, report?.courseId]);

  const questionLookup = useMemo(() => buildQuestionLookup(course), [course]);

  // Latest report of each type for the same paper: lets faculty flip between
  // the analyses the full audit produced without leaving the page.
  const siblingReports = useMemo(() => {
    if (!report?.questionPaperId) return [];
    const latestByType = new Map<string, AnalysisReportRecord>();
    for (const r of allReports ?? []) {
      if (r.questionPaperId !== report.questionPaperId) continue;
      const existing = latestByType.get(r.reportType);
      if (!existing || new Date(r.createdAt) > new Date(existing.createdAt) || r.id === report.id) {
        latestByType.set(r.reportType, r);
      }
    }
    return Array.from(latestByType.values()).sort((a, b) => REPORT_ORDER.indexOf(a.reportType) - REPORT_ORDER.indexOf(b.reportType));
  }, [allReports, report?.questionPaperId, report?.id]);

  if (isLoading) return <LoadingState label="Loading report..." />;

  if (isError || !report) {
    return (
      <EmptyState
        icon={BookOpenCheck}
        title="Report not found"
        description="This report may have been removed, or you may not have access to it."
      />
    );
  }

  const copilotContextLabel =
    report.reportType === "EXAM_QUALITY"
      ? `Quality Score: ${Math.round((report.resultJson as any)?.overallScore ?? 0)} · Issues: ${report.recommendations.length}`
      : reportTypeLabel(report.reportType);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_420px] xl:grid-cols-[minmax(0,1fr)_460px] lg:items-start">
      <div className="flex flex-col gap-6">
        <PageHeader
          title={reportTypeLabel(report.reportType)}
          description={`Generated ${formatDateTime(report.createdAt)}`}
          actions={
            <div className="flex items-center gap-2">
              <Badge variant="outline">Report #{report.id}</Badge>
              <Button variant="outline" size="sm" onClick={downloadPdf} disabled={downloading} className="gap-1.5">
                {downloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                {downloading ? "Preparing PDF…" : "Download PDF"}
              </Button>
            </div>
          }
        />
        {downloadError && (
          <p role="alert" className="rounded-md border border-error-border bg-error-bg px-3 py-2 text-small text-error">{downloadError}</p>
        )}

        {siblingReports.length > 1 && (
          <nav aria-label="Analyses of this paper" className="flex flex-wrap gap-2 rounded-lg border border-border bg-muted/40 p-1.5">
            {siblingReports.map((r) => {
              const active = r.id === report.id;
              return (
                <Link
                  key={r.id}
                  to={`/reports/${r.id}`}
                  aria-current={active ? "page" : undefined}
                  className={
                    active
                      ? "rounded-md bg-card px-3 py-1.5 text-small font-semibold text-foreground shadow-xs ring-1 ring-border"
                      : "rounded-md px-3 py-1.5 text-small font-medium text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
                  }
                >
                  {reportTypeLabel(r.reportType)}
                </Link>
              );
            })}
          </nav>
        )}

        {report.reportType === "EXAM_QUALITY" && (
          <ExamQualityReport
            result={report.resultJson as unknown as ExamQualityResult}
            similarity={similarity}
            coMapping={coMapping}
            questionLookup={questionLookup}
          />
        )}
        {report.reportType === "SYLLABUS_COVERAGE" && (
          <SyllabusCoverageReport result={report.resultJson as unknown as SyllabusCoverageResult} />
        )}
        {report.reportType === "QUESTION_SIMILARITY" && (
          <SimilarityReport result={report.resultJson as unknown as QuestionSimilarityResult} questionLookup={questionLookup} />
        )}
        {report.reportType === "CO_MAPPING" && (
          <CoMappingReport result={report.resultJson as unknown as CoMappingResult} />
        )}
        {report.reportType === "QUESTION_REVIEW" && (
          <QuestionReviewReport result={report.resultJson as unknown as QuestionReviewResult} reportId={report.id} />
        )}
        {report.reportType === "GENERATED_PAPER" && (
          <GeneratedPaperReport result={report.resultJson as unknown as GeneratedPaperResult} reportId={report.id} />
        )}
        {(report.reportType === "ACADEMIC_MEMORY") && (
          <DecisionContractCard explanation={(report.resultJson as unknown as { explanation: AIExplanation }).explanation} />
        )}
        <ProvenancePanel reportId={report.id} />
      </div>

      {report.courseId && (
        <div className="min-h-[560px] lg:sticky lg:top-6 lg:h-[calc(100vh-7rem)]">
          <CopilotPanel
            courseId={report.courseId}
            examId={report.questionPaperId ?? undefined}
            reportId={report.id}
            contextLabel={copilotContextLabel}
          />
        </div>
      )}
    </div>
  );
}

function SyllabusCoverageReport({ result }: { result: SyllabusCoverageResult }) {
  return (
    <>
      <ScoreHero score={result.coveragePercentage} title="Syllabus Coverage Score" subtitle="AI-generated assessment" />
      <DecisionContractCard explanation={result.explanation} />
      <ReportSection
        icon={BookOpenCheck}
        title="Coverage breakdown"
        explanation="Which syllabus topics appear in the exam, which are missing, and which are overrepresented."
      >
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div>
            <p className="mb-2 text-small font-semibold text-success">Covered topics</p>
            <ul className="flex flex-col gap-1.5 text-small text-foreground">
              {result.coveredTopics.map((t) => (
                <li key={t}>• {t}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-2 text-small font-semibold text-error">Missing topics</p>
            <ul className="flex flex-col gap-1.5 text-small text-foreground">
              {result.missingTopics.map((t) => (
                <li key={t}>• {t}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-2 text-small font-semibold text-warning">Overused topics</p>
            <ul className="flex flex-col gap-1.5 text-small text-foreground">
              {result.overusedTopics.map((t) => (
                <li key={t.topic}>
                  • {t.topic} ({t.occurrences}×)
                </li>
              ))}
            </ul>
          </div>
        </div>
      </ReportSection>
    </>
  );
}

function SimilarityReport({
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

function CoMappingReport({ result }: { result: CoMappingResult }) {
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

function QuestionReviewReport({ result, reportId }: { result: QuestionReviewResult; reportId: number }) {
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
