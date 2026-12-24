import type { BloomLevel } from "./explain";
import type { Question } from "./documents";

export interface QuestionRewriteVariant {
  text: string;
  bloomLevel: BloomLevel;
  marks: number;
  rationale: string;
}

export interface QuestionRewriteResult {
  original: { text: string; marks: number };
  mode: string;
  variants: QuestionRewriteVariant[];
}

export interface ExamBlueprint {
  id?: number;
  courseId: number;
  targetBloom: Record<string, number>;
  outcomeWeights: Record<string, number> | null;
  topicWeights: Record<string, number> | null;
  totalMarks: number;
  questionCount: number;
  notes: string | null;
  updatedAt?: string;
  isDefault?: boolean;
}

export interface BlueprintComparison {
  courseId: number;
  paperId: number;
  totalMarks: number;
  labelledMarks: number;
  unlabelledQuestions: number;
  bloom: Array<{ level: string; target: number; observed: number; deviation: number }>;
  outcomes: Array<{ code: string; target: number; observed: number; deviation: number }> | null;
  topics: Array<{ topic: string; target: number; observed: number; deviation: number }> | null;
  maxAbsDeviation: number;
  fitScore: number;
  verdict: "ON_TARGET" | "MINOR_DRIFT" | "OFF_TARGET";
  notes: string[];
}

export interface BankQuestion extends Question {
  paper: { id: number; year: number; semester: string };
  usedCount: number;
}

export interface LecturePlanWeek {
  week: number;
  title: string;
  topics: string[];
  outcomes: string[];
  activities: string[];
  assessment: string | null;
  materialsHint: string | null;
}

export interface LecturePlanRecord {
  id: number;
  courseId: number;
  weeks: number;
  hoursPerWeek: number;
  planJson: { title: string; weeks: LecturePlanWeek[]; assumptions: string[] };
  createdAt: string;
}

export interface MaterialGapTopic {
  chunkIndex: number;
  excerpt: string;
  bestSimilarity: number;
  status: "COVERED" | "PARTIAL" | "GAP";
  bestMaterial: { materialId: number; title: string; locator: string | null } | null;
}

export interface MaterialGapResult {
  courseId: number;
  syllabusChunks: number;
  materials: number;
  covered: number;
  partial: number;
  gaps: number;
  coveragePercent: number;
  topics: MaterialGapTopic[];
  method: "EMBEDDING" | "UNAVAILABLE";
  note: string;
}
