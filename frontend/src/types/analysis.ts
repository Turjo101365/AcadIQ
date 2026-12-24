import type { BloomLevel, ExplainableResult, Priority } from "./explain";

export interface TopicCoverage {
  topic: string;
  coveredInExam: boolean;
  questionCount: number;
  marksAllocated: number;
  reason: string;
}

export interface BloomDistribution {
  level: BloomLevel;
  questionCount: number;
  marksAllocated: number;
  percentage: number;
}

export interface Recommendation {
  id?: number;
  message: string;
  priority: Priority;
}

export interface ExamQualityResult extends ExplainableResult {
  reportId: number;
  overallScore: number;
  topicCoverage: TopicCoverage[];
  bloomDistribution: BloomDistribution[];
  marksDistribution: { topic: string; marks: number; percentage: number }[];
  learningOutcomeAlignment: { outcome: string; addressed: boolean }[];
  recommendations: Recommendation[];
}

export interface SyllabusCoverageResult extends ExplainableResult {
  reportId: number;
  coveredTopics: string[];
  missingTopics: string[];
  overusedTopics: { topic: string; occurrences: number }[];
  coveragePercentage: number;
}

export interface SimilarityMatch {
  currentQuestionId: number;
  previousQuestionId: number;
  similarityPercentage: number;
  matchType: "DUPLICATE" | "SIMILAR_CONCEPT" | "REPEATED_PATTERN";
  reason: string;
  confidence: number;
  /** Cosine similarity (0-1) from the local embedding model; reproducible, model-free. */
  vectorSimilarity?: number;
  source?: "EMBEDDING+LLM" | "LLM_ONLY";
  /** "2/3" style vote when the report was run with reliability=verified. */
  votes?: string;
  contested?: boolean;
  modelAgreement?: number | null;
  evidenceSufficiency?: number;
}

export interface RetrievalProvenance {
  method: "EMBEDDING+LLM" | "LLM_ONLY";
  embeddingModel: string | null;
  similarityFloor: number | null;
  configuredFloor: number | null;
  backgroundP95: number | null;
  nearDuplicateThreshold: number | null;
  topK: number | null;
  candidatePairs: number;
  rejectedPairs: number;
  llmCalls: number;
  truncated: boolean;
  fallbackReason?: string;
}

export interface QuestionSimilarityResult extends ExplainableResult {
  reportId: number;
  matches: SimilarityMatch[];
  overallDuplicationPercentage: number;
  recommendation: string;
  retrieval?: RetrievalProvenance;
}

export type CoMappingStrength = "WEAK" | "MODERATE" | "STRONG";

export interface CoMapping {
  questionId: number;
  courseOutcome: string;
  strength: CoMappingStrength;
  decision: string;
  rationale: string;
  reason: string;
  confidence: number;
}

export interface Issue {
  severity: Priority;
  message: string;
  questionId?: number;
}

export interface CoMappingResult extends ExplainableResult {
  reportId: number;
  qualityScore: number;
  coverage: Record<string, number>;
  mappings: CoMapping[];
  unmappedQuestionIds: number[];
  issues: Issue[];
  recommendations: Recommendation[];
}

export interface QuestionReviewItem {
  questionId: number;
  clarityScore: number;
  bloomLevel: BloomLevel;
  topic?: string;
  bloomVotes?: string;
  bloomContested?: boolean;
  decision: string;
  reason: string;
  confidence: number;
  issues: string[];
  suggestedRewrite?: string;
}

export interface QuestionReviewResult extends ExplainableResult {
  reportId: number;
  qualityScore: number;
  questions: QuestionReviewItem[];
  issues: Issue[];
  recommendations: Recommendation[];
}
