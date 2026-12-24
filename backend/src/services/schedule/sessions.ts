import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "../../database/prismaClient";
import { AppError } from "../../middleware/error.middleware";
import { auditService } from "../audit.service";
import { toMinutes, todayIso, addDays } from "./dates";
import { blockedDates, findFreeSlots } from "./sessionGenerator";
import { departmentRoutineService } from "./departmentRoutine.service";
import { rangeQuerySchema, sessionCreateSchema, sessionUpdateSchema, cancelSchema, rescheduleSchema, logSchema } from "./schemas";
import { ownedTerm, matchCourseId, ownedSession } from "./ownership";

export const sessionActions = {
  // ---- Sessions ----
  async listSessions(facultyId: number, termId: number, query: z.infer<typeof rangeQuerySchema>) {
    const term = await ownedTerm(facultyId, termId);
    return prisma.classSession.findMany({
      where: { termId, date: { gte: query.from ?? term.startDate, lte: query.to ?? term.endDate }, ...(query.courseId ? { courseId: query.courseId } : {}) },
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
      include: { course: { select: { id: true, courseCode: true, courseName: true } } },
    });
  },

  async createSession(facultyId: number, termId: number, input: z.infer<typeof sessionCreateSchema>) {
    const term = await ownedTerm(facultyId, termId);
    if (input.date < term.startDate || input.date > term.endDate) throw new AppError("Date is outside the term", 422);
    const clash = await prisma.classSession.findFirst({
      where: { termId, date: input.date, status: { in: ["SCHEDULED", "MAKEUP", "HELD"] }, startTime: { lt: input.endTime }, endTime: { gt: input.startTime } },
    });
    if (clash) throw new AppError(`Clashes with ${clash.courseLabel} ${clash.startTime}–${clash.endTime}`, 422);
    return prisma.classSession.create({
      data: {
        termId,
        ...input,
        section: input.section ?? null,
        room: input.room ?? null,
        courseId: await matchCourseId(facultyId, input.courseLabel, input.courseId),
        plannedTopics: input.plannedTopics ?? Prisma.DbNull,
        status: "MAKEUP",
      },
    });
  },

  async updateSession(facultyId: number, sessionId: number, input: z.infer<typeof sessionUpdateSchema>) {
    const session = await ownedSession(facultyId, sessionId);
    const startTime = input.startTime ?? session.startTime;
    const endTime = input.endTime ?? session.endTime;
    if (toMinutes(endTime) <= toMinutes(startTime)) throw new AppError("endTime must be after startTime", 422);
    return prisma.classSession.update({ where: { id: sessionId }, data: { ...input, plannedTopics: input.plannedTopics === undefined ? undefined : input.plannedTopics } });
  },

  async deleteSession(facultyId: number, sessionId: number) {
    const session = await ownedSession(facultyId, sessionId);
    if (session.slotId && session.status === "SCHEDULED") throw new AppError("Generated sessions cannot be deleted — cancel them instead, or remove the slot", 422);
    const originalId = session.rescheduledFromId;
    if (originalId === null) {
      await prisma.classSession.delete({ where: { id: sessionId } });
      return { id: sessionId };
    }
    // Without its make-up the original class is owed again: put it back where it can be restored or rescheduled.
    const original = await prisma.classSession.findUniqueOrThrow({ where: { id: originalId }, select: { date: true } });
    const events = await prisma.calendarEvent.findMany({ where: { termId: session.termId }, select: { date: true, endDate: true, kind: true, title: true } });
    const holiday = blockedDates(events, { start: original.date, end: original.date }).has(original.date);
    await prisma.$transaction([
      prisma.classSession.delete({ where: { id: sessionId } }),
      prisma.classSession.update({ where: { id: originalId }, data: { status: holiday ? "HOLIDAY" : "CANCELLED" } }),
    ]);
    return { id: sessionId };
  },

  async cancelSession(facultyId: number, sessionId: number, input: z.infer<typeof cancelSchema>) {
    const session = await ownedSession(facultyId, sessionId);
    if (!["SCHEDULED", "MAKEUP"].includes(session.status)) throw new AppError(`Cannot cancel a ${session.status.toLowerCase()} session`, 422);
    const updated = await prisma.classSession.update({ where: { id: sessionId }, data: { status: "CANCELLED", reason: input.reason ?? null } });
    await auditService.recordAuditLog({ userId: facultyId, action: "Faculty cancelled class", document: `session:${sessionId}` });
    return updated;
  },

  async restoreSession(facultyId: number, sessionId: number) {
    const session = await ownedSession(facultyId, sessionId);
    if (session.status !== "CANCELLED") throw new AppError("Only cancelled sessions can be restored", 422);
    const makeup = await prisma.classSession.findFirst({ where: { rescheduledFromId: sessionId } });
    if (makeup) throw new AppError("Delete the make-up class first", 422);
    return prisma.classSession.update({ where: { id: sessionId }, data: { status: "SCHEDULED", reason: null } });
  },

  /** Deterministic suggestions; the faculty picks one (or types their own) — the AI never writes the calendar. */
  async suggestReschedule(facultyId: number, sessionId: number) {
    const session = await ownedSession(facultyId, sessionId);
    const term = session.term;
    const from = session.date > todayIso() ? session.date : todayIso();
    const to = addDays(from, 21) <= term.endDate ? addDays(from, 21) : term.endDate;
    const [existing, events, hooks] = await Promise.all([
      prisma.classSession.findMany({ where: { termId: term.id, date: { gte: from, lte: to } }, select: { id: true, date: true, startTime: true, endTime: true, status: true, section: true, courseLabel: true, room: true } }),
      prisma.calendarEvent.findMany({ where: { termId: term.id } }),
      departmentRoutineService.availabilityHooks(),
    ]);
    const suggestions = findFreeSlots(session, existing.filter((e) => e.id !== session.id), events, { from, to, limit: 6, hooks: hooks ?? undefined });
    return { sessionId, window: { from, to }, suggestions, roomAware: Boolean(hooks) };
  },

  async rescheduleSession(facultyId: number, sessionId: number, input: z.infer<typeof rescheduleSchema>) {
    const session = await ownedSession(facultyId, sessionId);
    if (!["SCHEDULED", "CANCELLED", "HOLIDAY", "MAKEUP"].includes(session.status)) throw new AppError(`Cannot reschedule a ${session.status.toLowerCase()} session`, 422);
    if (input.date < session.term.startDate || input.date > session.term.endDate) throw new AppError("New date is outside the term", 422);
    const existingMakeup = await prisma.classSession.findFirst({ where: { rescheduledFromId: sessionId } });
    if (existingMakeup) throw new AppError("This session already has a make-up class", 422);
    const clash = await prisma.classSession.findFirst({
      where: { termId: session.termId, id: { not: sessionId }, date: input.date, status: { in: ["SCHEDULED", "MAKEUP", "HELD"] }, startTime: { lt: input.endTime }, endTime: { gt: input.startTime } },
    });
    if (clash) throw new AppError(`Clashes with ${clash.courseLabel} on ${input.date} ${clash.startTime}–${clash.endTime}`, 422);

    const [original, makeup] = await prisma.$transaction([
      prisma.classSession.update({ where: { id: sessionId }, data: { status: "RESCHEDULED", reason: input.reason ?? session.reason } }),
      prisma.classSession.create({
        data: {
          termId: session.termId,
          slotId: null,
          courseId: session.courseId,
          courseLabel: session.courseLabel,
          section: session.section,
          date: input.date,
          startTime: input.startTime,
          endTime: input.endTime,
          room: input.room === undefined ? session.room : input.room,
          kind: session.kind,
          status: "MAKEUP",
          rescheduledFromId: sessionId,
          plannedWeek: session.plannedWeek,
          plannedTopics: session.plannedTopics ?? Prisma.DbNull,
        },
      }),
    ]);
    await auditService.recordAuditLog({ userId: facultyId, action: "Faculty rescheduled class", document: `session:${sessionId}` });
    return { original, makeup };
  },

  async logSession(facultyId: number, sessionId: number, input: z.infer<typeof logSchema>) {
    const session = await ownedSession(facultyId, sessionId);
    if (["CANCELLED", "HOLIDAY", "RESCHEDULED"].includes(session.status)) throw new AppError("This class did not take place", 422);
    return prisma.classSession.update({
      where: { id: sessionId },
      data: { status: "HELD", coveredTopics: input.coveredTopics, notes: input.notes ?? null, materialIds: input.materialIds ?? Prisma.DbNull, loggedAt: new Date() },
    });
  },

  // ---- Derived views ----
  async makeupDebt(facultyId: number, termId: number) {
    await ownedTerm(facultyId, termId);
    const lost = await prisma.classSession.findMany({
      where: { termId, status: { in: ["CANCELLED", "HOLIDAY"] }, rescheduledTo: null },
      orderBy: { date: "asc" },
      select: { id: true, courseId: true, courseLabel: true, section: true, date: true, startTime: true, endTime: true, status: true, reason: true },
    });
    const byCourse = new Map<string, { courseId: number | null; courseLabel: string; owed: typeof lost }>();
    for (const s of lost) {
      const key = `${s.courseLabel}|${s.section ?? ""}`;
      const entry = byCourse.get(key) ?? { courseId: s.courseId, courseLabel: `${s.courseLabel}${s.section ? ` (${s.section})` : ""}`, owed: [] };
      entry.owed.push(s);
      byCourse.set(key, entry);
    }
    return { total: lost.length, courses: [...byCourse.values()].sort((a, b) => b.owed.length - a.owed.length) };
  },
};
