import { prisma } from "../../database/prismaClient";
import { AppError } from "../../middleware/error.middleware";
import { matchCourse } from "../../utils/textMatch";

export async function ownedTerm(facultyId: number, termId: number) {
  const term = await prisma.term.findFirst({ where: { id: termId, facultyId } });
  if (!term) throw new AppError("Term not found", 404);
  return term;
}

export async function ownedSession(facultyId: number, sessionId: number) {
  const session = await prisma.classSession.findFirst({ where: { id: sessionId, term: { facultyId } }, include: { term: true } });
  if (!session) throw new AppError("Class session not found", 404);
  return session;
}

/** Resolves a slot's courseLabel to one of the faculty's courses by code prefix, so sessions link to syllabus/plan. */
export async function matchCourseId(facultyId: number, label: string, explicit?: number | null): Promise<number | null> {
  if (explicit) {
    const course = await prisma.course.findFirst({ where: { id: explicit, facultyId }, select: { id: true } });
    if (!course) throw new AppError("courseId does not belong to you", 422);
    return course.id;
  }
  const courses = await prisma.course.findMany({ where: { facultyId }, select: { id: true, courseCode: true } });
  return matchCourse(courses, label)?.id ?? null;
}
