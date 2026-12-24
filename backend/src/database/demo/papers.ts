import type { Prisma } from "@prisma/client";
import { prisma } from "../prismaClient";

type PaperDef = Omit<Prisma.QuestionPaperUncheckedCreateInput, "courseId" | "questions"> & {
  questions: Prisma.QuestionUncheckedCreateWithoutPaperInput[];
};

/** The paper with this file name in the course; created with its questions when it is not there yet. */
export async function ensurePaper(courseId: number, { questions, ...paper }: PaperDef) {
  const existing = await prisma.questionPaper.findFirst({
    where: { courseId, originalName: paper.originalName },
    include: { questions: true },
  });
  if (existing) return existing;
  return prisma.questionPaper.create({
    data: { ...paper, courseId, questions: { create: questions } },
    include: { questions: true },
  });
}
