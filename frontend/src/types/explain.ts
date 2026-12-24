export interface NeighbourHit {
  questionId: number;
  questionText: string;
  paperId: number;
  sequenceNumber: number;
  semester: string;
  year: number;
  bloomLevel: string | null;
  topic: string | null;
  cosine: number;
  nearDuplicate: boolean;
}

export interface CopilotRetrieval {
  method: "EMBEDDING" | "FULL_CONTEXT";
  syllabusChunks: number;
  syllabusChars: number;
  materialChunks?: number;
  relevantQuestions: number[];
  reason?: string;
}

export type BloomLevel = "REMEMBER" | "UNDERSTAND" | "APPLY" | "ANALYZE" | "EVALUATE" | "CREATE";

export type Priority = "LOW" | "MEDIUM" | "HIGH";

export interface EvidenceBreakdown {
  documentCompleteness: number;
  questionSample: number;
  syllabus: number;
  courseOutcomes: number;
  history: number;
}

/**
 * Reliability v2: `confidence` = min(evidenceSufficiency, modelAgreement ?? evidenceSufficiency).
 * `modelAgreement` is null for single runs and measures answer stability, never accuracy.
 * Reports without `reliabilityVersion` are v1 (confidence = input completeness only).
 */
export interface AIExplanation {
  decision: string;
  reason: string;
  confidence: number;
  evidenceSufficiency?: number;
  evidenceBreakdown?: EvidenceBreakdown;
  modelAgreement?: number | null;
  sampleCount?: number;
  agreementMode?: "self-consistency" | "cross-model";
  agreementModels?: string[];
  retrievalSupport?: number | null;
  reliabilityNote?: string;
  reliabilityVersion?: 2;
}

export type ReliabilityMode = "fast" | "verified" | "cross-model";

export interface ExplainableResult extends AIExplanation {
  explanation: AIExplanation;
}
