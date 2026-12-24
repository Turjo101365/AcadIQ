import React from "react";

interface RubricBreakdown {
  conceptual_accuracy: number;
  completeness: number;
  clarity: number;
  terminology: number;
}

export interface ModelEvalResult {
  name: string;
  provider?: string;
  kind?: 'llm' | 'heuristic';
  assigned_marks: number;
  rubric_score: number;
  rubric_breakdown: RubricBreakdown;
  feedback: string;
}

export interface MultiLlmEvaluationResponse {
  question: string;
  max_marks: number;
  student_answer: string;
  reference_answer?: string;
  jury?: {
    mode: 'multi-model' | 'single-model' | 'heuristic';
    requested: number;
    responded: number;
    failed: { name: string; error: string }[];
  };
  consensus: {
    assigned_marks: number;
    percentage: number;
    rubric_overall_score: number;
    rubric_breakdown: RubricBreakdown;
    variance_percentage: number;
    jury_confidence?: number;
    has_high_discrepancy: boolean;
    recommendation: string;
  };
  models: Record<string, ModelEvalResult>;
  /** Counts of PII patterns scrubbed from the student answer before it reached any LLM. */
  privacy?: { pii_redactions: Record<string, number> };
}

export interface ModelVisualSpec {
  id: string;
  name: string;
  shortName: string;
  badge: string;
  badgeColor: string;
  borderColor: string;
  textColor: string;
  dotColor: string;
  icon: React.ComponentType<{ className?: string }>;
  params?: string;
}
