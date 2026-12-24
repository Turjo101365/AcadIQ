import type { Priority } from "./explain";

/* ---------- Faculty workflows: marks, rubrics, blueprint, question bank, lecture plan, gaps ---------- */

export interface MarksUploadResult {
  paperId: number;
  students: number;
  questionsMatched: number;
  questionsInPaper: number;
  unmatchedQuestions: number[];
  unknownColumns: string[];
}

export interface MarksSummary {
  paperId: number;
  students: number;
  uploadedAt: string | null;
}

export interface ItemStat {
  questionId: number;
  sequenceNumber: number;
  maxMarks: number;
  text: string;
  bloomLevel: string | null;
  topic: string | null;
  mean: number;
  sd: number;
  difficulty: number;
  difficultyBand: "EASY" | "MODERATE" | "HARD";
  discrimination: number;
  discriminationBand: "EXCELLENT" | "GOOD" | "MARGINAL" | "POOR";
  pointBiserial: number | null;
  zeroRate: number;
  fullMarksRate: number;
}

export interface GroupAttainment {
  key: string;
  label: string;
  questionCount: number;
  maxMarks: number;
  meanPercent: number;
  studentsAboveThreshold: number;
  attainmentLevel: 0 | 1 | 2 | 3;
  questionSequence: number[];
}

export interface MarksAnalysisResult {
  paperId: number;
  courseId: number;
  paper: { year: number; semester: string };
  thresholdPercent: number;
  students: number;
  items: ItemStat[];
  totals: {
    maxMarks: number;
    mean: number;
    median: number;
    sd: number;
    min: number;
    max: number;
    passMarkPercent: number;
    passRate: number;
    cronbachAlpha: number | null;
    alphaBand: "EXCELLENT" | "GOOD" | "ACCEPTABLE" | "QUESTIONABLE" | "POOR" | null;
  };
  distribution: Array<{ label: string; from: number; to: number; count: number }>;
  bloomAttainment: GroupAttainment[];
  topicAttainment: GroupAttainment[];
  coAttainment: GroupAttainment[];
  coMappingSource: { reportId: number; createdAt: string } | null;
  recommendations: Array<{ message: string; priority: Priority; questionId?: number }>;
  note: string;
}

export interface RubricQuestionScheme {
  questionId: number;
  sequenceNumber: number;
  marks: number;
  modelAnswer: string;
  markingPoints: Array<{ point: string; marks: number }>;
  partialCreditRules: string[];
  commonErrors: string[];
}

export interface RubricRecord {
  id: number;
  courseId: number;
  questionPaperId: number | null;
  name: string;
  description: string | null;
  criteria: { questions: RubricQuestionScheme[]; generalGuidance: string[]; rescaled?: number[] };
  maxScore: number | string;
  createdAt: string;
  updatedAt: string;
}
