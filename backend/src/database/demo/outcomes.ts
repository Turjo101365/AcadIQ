import { prisma } from "../prismaClient";

export interface OutcomeDef {
  code: string;
  description: string;
}

/** Saves the outcomes of a course; returns the id of each code. */
export async function saveOutcomes(courseId: number, outcomes: OutcomeDef[]) {
  const ids = new Map<string, number>();
  for (const co of outcomes) {
    const outcome = await prisma.courseOutcome.upsert({
      where: {
        courseId_code: {
          courseId,
          code: co.code,
        },
      },
      update: { description: co.description },
      create: {
        courseId,
        code: co.code,
        description: co.description,
      },
    });
    ids.set(outcome.code, outcome.id);
  }
  return ids;
}
