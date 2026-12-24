import type { Question, QuestionPaper } from "@prisma/client";
import { prisma } from "../prismaClient";

/** Remembers the questions of a paper, so that later exams can be compared with them. */
export async function recordHistory(courseId: number, paper: QuestionPaper & { questions: Question[] }) {
  for (const q of paper.questions) {
    await prisma.questionHistory.upsert({
      where: { sourceQuestionId: q.id },
      update: {
        questionText: q.questionText,
        semester: paper.semester,
        year: paper.year,
      },
      create: {
        courseId,
        sourceQuestionId: q.id,
        questionText: q.questionText,
        semester: paper.semester,
        year: paper.year,
      },
    });
  }
}
