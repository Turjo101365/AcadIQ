import { Prisma, ReportType } from "@prisma/client";
import { prisma } from "../prismaClient";
import type { RecommendationDef } from "./coMapping";

export interface ExamQualityDemo {
  facultyId: number;
  courseId: number;
  paperId: number;
  recommendations: RecommendationDef[];
  result: {
    qualityScore: number;
    scoreFactors: { factor: string; score: number; weight: number; reason: string }[];
    positivePoints: string[];
    issues: { severity: string; message: string; reason: string }[];
    explanation: { decision: string; reason: string; confidence: number };
    [section: string]: unknown;
  };
}

/** Saves the quality report of a paper, once. */
export async function seedExamQuality({ facultyId, courseId, paperId, recommendations, result }: ExamQualityDemo) {
  const existing = await prisma.analysisReport.findFirst({
    where: {
      facultyId,
      courseId,
      questionPaperId: paperId,
      reportType: ReportType.EXAM_QUALITY,
    },
  });

  if (existing) return;

  const report = await prisma.analysisReport.create({
    data: {
      facultyId,
      courseId,
      questionPaperId: paperId,
      reportType: ReportType.EXAM_QUALITY,
      resultJson: result as unknown as Prisma.InputJsonValue,
      examQualityScore: {
        create: {
          qualityScore: result.qualityScore,
          scoreFactors: result.scoreFactors as unknown as Prisma.InputJsonValue,
          positivePoints: result.positivePoints as Prisma.InputJsonValue,
          issues: result.issues as unknown as Prisma.InputJsonValue,
          recommendations: recommendations as unknown as Prisma.InputJsonValue,
          confidenceScore: result.explanation.confidence,
        },
      },
      explanation: {
        create: {
          module: "EXAM_QUALITY",
          decision: result.explanation.decision,
          reason: result.explanation.reason,
          confidence: result.explanation.confidence,
        },
      },
    },
  });

  await prisma.recommendation.createMany({
    data: recommendations.map((r) => ({
      reportId: report.id,
      message: r.message,
      priority: r.priority,
    })),
  });
}
