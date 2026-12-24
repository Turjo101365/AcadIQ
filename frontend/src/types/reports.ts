import type { AIExplanation, BloomLevel, ExplainableResult, ReliabilityMode } from "./explain";
import type { Recommendation } from "./analysis";

export type ReportType =
  | "EXAM_QUALITY"
  | "SYLLABUS_COVERAGE"
  | "QUESTION_SIMILARITY"
  | "QUESTION_REVIEW"
  | "CO_MAPPING"
  | "ACADEMIC_MEMORY"
  | "GENERATED_PAPER";

export interface QuestionFeedback {
  id: number;
  questionId: number;
  reportId: number | null;
  verdict: "UP" | "DOWN";
  aiBloomLevel: string | null;
  correctedBloomLevel: string | null;
  aiTopic: string | null;
  correctedTopic: string | null;
  note: string | null;
  createdAt: string;
}

export interface FeedbackStats {
  total: number;
  thumbsUp: number;
  thumbsDown: number;
  bloomCorrections: number;
  bloomAgreementPercent: number | null;
  cohensKappa: number | null;
  kappaNote: string;
}

export interface ProvenanceRun {
  id: number;
  pipeline: string;
  prompt: { id: string; version: string; hash: string; current: boolean };
  model: string;
  temperature: number;
  inputHash: string;
  sampleCount: number;
  cacheHit: boolean;
  usage: { promptTokens: number | null; completionTokens: number | null; totalTokens: number | null };
  latencyMs: number;
  status: "OK" | "VALIDATION_FAILED" | "PROVIDER_ERROR";
  agreement: { sampleCount: number; agreement: number; spread?: number; has_high_discrepancy: boolean; votes?: Record<string, string>; contested?: string[] } | null;
  requestId: string | null;
  createdAt: string;
  samples: Array<{ id: number; sampleIndex: number; validated: boolean; createdAt: string }>;
}

export interface ReportProvenance {
  reportId: number;
  reportType: ReportType;
  createdAt: string;
  reliabilityVersion: number;
  runs: ProvenanceRun[];
  totals: { llmCalls: number; cacheHits: number; totalTokens: number; latencyMs: number };
}

export interface ReproduceResult {
  originalReportId: number;
  reproducedReportId: number;
  reportType: ReportType;
  reliability: ReliabilityMode;
  inputsUnchanged: boolean;
  promptsUnchanged: boolean;
  identical: boolean;
  headline: { before: Record<string, unknown>; after: Record<string, unknown>; changes: Record<string, { before: unknown; after: unknown }> };
  comparison: Array<{ pipeline: string; inputHashMatch: boolean; promptHashMatch: boolean; modelMatch: boolean; temperatureMatch: boolean }>;
  note: string;
}

export interface GeneratedPaperQuestion {
  sequenceNumber: number;
  text: string;
  marks: number;
  intendedBloom: BloomLevel;
  intendedOutcome: string | null;
  topic: string;
}

export interface GeneratedPaperResult extends ExplainableResult {
  reportId: number;
  courseId: number;
  constraints: { questionCount: number; totalMarks: number; targetBloom: Record<string, number>; outcomeWeights?: Record<string, number>; passThreshold: number; maxIterations: number };
  paper: { title: string; questions: GeneratedPaperQuestion[]; designNotes: string };
  verification: {
    objective: number;
    passed: boolean;
    scores: Record<string, number>;
    weights: Record<string, number>;
    violations: string[];
    observedBloom: Record<string, number>;
    observedOutcomes: Record<string, number>;
    marksTotal: number;
    nearDuplicates: Array<{ sequenceNumber: number; cosine: number }>;
    llmCalls: number;
  };
  iterations: Array<{ iteration: number; objective: number; passed: boolean; violations: string[]; feedback: string | null; questionCount: number }>;
  bestIteration: number;
  totalLlmCalls: number;
  grounding?: { focus?: "taught" | "balanced" | "syllabus"; teachingMaterials: number; materialChunks: number; materialChars: number; syllabusChars: number; materialIds?: number[] | null };
}

export type FullAnalysisKey = "examQuality" | "syllabusCoverage" | "questionReview" | "coMapping" | "similarity";

export interface FullAnalysisStep {
  key: FullAnalysisKey;
  label: string;
  status: "completed" | "failed" | "skipped";
  reportId?: number;
  error?: string;
  note?: string;
}

export interface FullAnalysisResult {
  courseId: number;
  questionPaperId: number;
  comparedAgainstPaperId: number | null;
  primaryReportId: number | null;
  completed: number;
  failed: number;
  steps: FullAnalysisStep[];
}

export interface AnalysisReport {
  id: number;
  facultyId: number;
  courseId: number | null;
  questionPaperId: number | null;
  reportType: ReportType;
  resultJson: Record<string, unknown>;
  createdAt: string;
  recommendations: Recommendation[];
  explanation?: AIExplanation | null;
}
