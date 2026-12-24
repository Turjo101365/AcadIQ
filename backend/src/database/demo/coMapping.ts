import { Prisma, Priority, ReportType } from "@prisma/client";
import { prisma } from "../prismaClient";
import type { OutcomeDef } from "./outcomes";

export interface MappingDef {
  sequenceNumber: number;
  outcomeCode: string;
  strength: string;
  decision: string;
  reason: string;
  confidence: number;
}

export interface RecommendationDef {
  message: string;
  priority: Priority;
}

export interface CoMappingDemo {
  facultyId: number;
  courseId: number;
  paperId: number;
  outcomes: OutcomeDef[];
  outcomeIds: Map<string, number>;
  mappings: MappingDef[];
  recommendations: RecommendationDef[];
  result: {
    qualityScore: number;
    coverage: Record<string, number>;
    coveragePercentage: number;
    missingOutcomes: string[];
    issues: { severity: string; message: string }[];
    explanation: { decision: string; reason: string; confidence: number };
  };
}

/** Links the questions of a paper to the course outcomes and saves the report about it, once per paper. */
export async function seedCoMapping(demo: CoMappingDemo) {
  const { facultyId, courseId, paperId, outcomes, outcomeIds, mappings, recommendations, result } = demo;
  const questions = await prisma.question.findMany({
    where: { paperId },
    orderBy: { sequenceNumber: "asc" },
  });

  const questionOf = (m: MappingDef) => questions.find((item) => item.sequenceNumber === m.sequenceNumber)!;

  let report = await prisma.analysisReport.findFirst({
    where: {
      facultyId,
      courseId,
      questionPaperId: paperId,
      reportType: ReportType.CO_MAPPING,
    },
  });

  const resultJson = {
    qualityScore: result.qualityScore,
    courseOutcomes: outcomes,
    questionCOMap: mappings.map((m) => ({
      questionId: questionOf(m).id,
      courseOutcome: m.outcomeCode,
      strength: m.strength,
      decision: m.decision,
      reason: m.reason,
      confidence: m.confidence,
    })),
    mappings: mappings.map((m) => ({
      questionId: questionOf(m).id,
      courseOutcome: m.outcomeCode,
      strength: m.strength,
      rationale: m.reason,
    })),
    coverage: result.coverage,
    coveragePercentage: result.coveragePercentage,
    missingOutcomes: result.missingOutcomes,
    unmappedQuestionIds: [],
    issues: result.issues,
    recommendations: recommendations.map((r) => ({ message: r.message, priority: r.priority })),
    explanation: result.explanation,
  };

  if (!report) {
    report = await prisma.analysisReport.create({
      data: {
        facultyId,
        courseId,
        questionPaperId: paperId,
        reportType: ReportType.CO_MAPPING,
        resultJson: resultJson as unknown as Prisma.InputJsonValue,
        explanation: {
          create: {
            module: "CO_MAPPING",
            decision: resultJson.explanation.decision,
            reason: resultJson.explanation.reason,
            confidence: resultJson.explanation.confidence,
          },
        },
      },
    });
  }

  for (const m of mappings) {
    const q = questions.find((item) => item.sequenceNumber === m.sequenceNumber);
    const coId = outcomeIds.get(m.outcomeCode);
    if (q && coId) {
      await prisma.questionCOMapping.upsert({
        where: {
          reportId_questionId_courseOutcomeId: {
            reportId: report.id,
            questionId: q.id,
            courseOutcomeId: coId,
          },
        },
        update: {
          strength: m.strength,
          decision: m.decision,
          reason: m.reason,
          confidence: m.confidence,
        },
        create: {
          reportId: report.id,
          questionId: q.id,
          courseOutcomeId: coId,
          strength: m.strength,
          decision: m.decision,
          reason: m.reason,
          confidence: m.confidence,
        },
      });
    }
  }

  const reportId = report.id;
  const existing = await prisma.recommendation.findMany({
    where: { reportId },
  });
  if (existing.length === 0) {
    await prisma.recommendation.createMany({
      data: recommendations.map((r) => ({
        reportId,
        message: r.message,
        priority: r.priority,
      })),
    });
  }
}
