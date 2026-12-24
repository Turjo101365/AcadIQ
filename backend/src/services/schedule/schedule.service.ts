import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "../../database/prismaClient";
import { AppError } from "../../middleware/error.middleware";
import { runLlmAnalysis } from "../../ai/runner";
import { CLASS_NOTICE_PROMPT, PACE_REPLAN_PROMPT } from "../../ai/prompts/timetable.prompt";
import { classNoticeResponseSchema, paceReplanResponseSchema } from "../../ai/schemas/facultyWorkflows.schema";
import { tracedAnalysis } from "../traced";
import { auditService } from "../audit.service";
import { addDays, DAY_NAMES, MAX_TERM_DAYS, spanDays, todayIso, toMinutes } from "./dates";
import { normalizeText } from "../../utils/textMatch";
import { detectClashes } from "./clashes";
import { computeWorkload } from "./workload";
import { departmentRoutineService } from "./departmentRoutine.service";
import { termSchema, termUpdateSchema, slotsBulkSchema, eventsBulkSchema, noticeSchema, replanSchema } from "./schemas";
import { ownedTerm, ownedSession, matchCourseId } from "./ownership";
import { regenerate } from "./regenerate";
import { calendarFeed } from "./calendarFeed";
import { sessionActions } from "./sessions";
export { termSchema, termUpdateSchema, slotSchema, SlotInput, slotsBulkSchema, eventBaseSchema, eventSchema, eventsBulkSchema, sessionCreateBaseSchema, sessionCreateSchema, sessionUpdateSchema, cancelSchema, rescheduleBaseSchema, rescheduleSchema, logSchema, rangeQuerySchema, noticeSchema, replanSchema } from "./schemas";

export const scheduleService = {
  // ---- Terms ----
  async listTerms(facultyId: number) {
    return prisma.term.findMany({ where: { facultyId }, orderBy: [{ isActive: "desc" }, { startDate: "desc" }], include: { _count: { select: { slots: true, sessions: true, events: true } } } });
  },

  async createTerm(facultyId: number, input: z.infer<typeof termSchema>) {
    return prisma.$transaction(async (tx) => {
      await tx.term.updateMany({ where: { facultyId, isActive: true }, data: { isActive: false } });
      return tx.term.create({ data: { facultyId, ...input, isActive: true } });
    });
  },

  async updateTerm(facultyId: number, termId: number, input: z.infer<typeof termUpdateSchema>) {
    const current = await ownedTerm(facultyId, termId);
    const startDate = input.startDate ?? current.startDate;
    const endDate = input.endDate ?? current.endDate;
    if (endDate <= startDate) throw new AppError("endDate must be after startDate", 422);
    // Authoritative span check: the schema can only see the fields the PATCH sent,
    // so a one-sided update is caught here against the stored term. Must run before
    // the write below — the row is committed before `regenerate`, so a span that
    // fails during generation would otherwise persist and break the term for good.
    if (spanDays(startDate, endDate) > MAX_TERM_DAYS) {
      throw new AppError(`A term cannot exceed ${MAX_TERM_DAYS} days`, 422);
    }
    if (input.isActive) await prisma.term.updateMany({ where: { facultyId, isActive: true, id: { not: termId } }, data: { isActive: false } });
    const term = await prisma.term.update({ where: { id: termId }, data: input });
    if (input.startDate || input.endDate) await regenerate(termId);
    return term;
  },

  async deleteTerm(facultyId: number, termId: number) {
    await ownedTerm(facultyId, termId);
    await prisma.term.delete({ where: { id: termId } });
    return { id: termId };
  },

  async activeTerm(facultyId: number) {
    return prisma.term.findFirst({ where: { facultyId, isActive: true } }) ?? prisma.term.findFirst({ where: { facultyId }, orderBy: { startDate: "desc" } });
  },

  // ---- Slots ----
  async listSlots(facultyId: number, termId: number) {
    await ownedTerm(facultyId, termId);
    return prisma.classSlot.findMany({ where: { termId }, orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }], include: { course: { select: { id: true, courseCode: true, courseName: true } } } });
  },

  async saveSlots(facultyId: number, termId: number, input: z.infer<typeof slotsBulkSchema>) {
    await ownedTerm(facultyId, termId);
    const rows: Prisma.ClassSlotCreateManyInput[] = [];
    for (const slot of input.slots) {
      rows.push({ termId, ...slot, section: slot.section ?? null, room: slot.room ?? null, courseId: await matchCourseId(facultyId, slot.courseLabel, slot.courseId) });
    }
    // Overlap check across the submitted set plus (unless replacing) the slots already stored.
    const existing = input.replace ? [] : await prisma.classSlot.findMany({ where: { termId } });
    const all = [...rows, ...existing];
    for (let i = 0; i < rows.length; i += 1) {
      for (let j = i + 1; j < all.length; j += 1) {
        const a = rows[i];
        const b = all[j];
        if (a.dayOfWeek === b.dayOfWeek && toMinutes(a.startTime) < toMinutes(b.endTime) && toMinutes(b.startTime) < toMinutes(a.endTime)) {
          throw new AppError(`Slots overlap on ${DAY_NAMES[a.dayOfWeek]}: ${a.courseLabel} ${a.startTime}–${a.endTime} and ${b.courseLabel} ${b.startTime}–${b.endTime}`, 422);
        }
      }
    }
    await prisma.$transaction(async (tx) => {
      if (input.replace) await tx.classSlot.deleteMany({ where: { termId } });
      await tx.classSlot.createMany({ data: rows });
    });
    const sessions = await regenerate(termId);
    await auditService.recordAuditLog({ userId: facultyId, action: "Faculty saved timetable slots", document: `term:${termId}` });
    return { slots: await this.listSlots(facultyId, termId), sessions };
  },

  async deleteSlot(facultyId: number, termId: number, slotId: number) {
    await ownedTerm(facultyId, termId);
    const result = await prisma.classSlot.deleteMany({ where: { id: slotId, termId } });
    if (!result.count) throw new AppError("Slot not found", 404);
    return { id: slotId, sessions: await regenerate(termId) };
  },

  // ---- Calendar events ----
  async listEvents(facultyId: number, termId: number) {
    await ownedTerm(facultyId, termId);
    return prisma.calendarEvent.findMany({ where: { termId }, orderBy: [{ date: "asc" }, { startTime: "asc" }], include: { course: { select: { id: true, courseCode: true } } } });
  },

  async addEvents(facultyId: number, termId: number, input: z.infer<typeof eventsBulkSchema>) {
    const term = await ownedTerm(facultyId, termId);
    // Containment cannot live in the schema (no term in scope there). Rejecting is
    // also the correct product behaviour: an event outside the term never affects
    // generation, so silently storing one only invites confusion later.
    for (const event of input.events) {
      const end = event.endDate ?? event.date;
      if (event.date < term.startDate || end > term.endDate) {
        throw new AppError(`Event "${event.title}" falls outside ${term.startDate} to ${term.endDate}`, 422);
      }
      if (event.courseId) {
        const owned = await prisma.course.findFirst({ where: { id: event.courseId, facultyId }, select: { id: true } });
        if (!owned) throw new AppError("courseId does not belong to you", 422);
      }
    }
    await prisma.calendarEvent.createMany({
      data: input.events.map((e) => ({ termId, ...e, endDate: e.endDate ?? null, courseId: e.courseId ?? null, section: e.section ?? null, startTime: e.startTime ?? null, endTime: e.endTime ?? null })),
    });
    const sessions = await regenerate(termId);
    const clashes = await this.clashes(facultyId, termId);
    return { events: await this.listEvents(facultyId, termId), sessions, clashes };
  },

  async deleteEvent(facultyId: number, termId: number, eventId: number) {
    await ownedTerm(facultyId, termId);
    const result = await prisma.calendarEvent.deleteMany({ where: { id: eventId, termId } });
    if (!result.count) throw new AppError("Event not found", 404);
    return { id: eventId, sessions: await regenerate(termId) };
  },

  /** Assessment sanity checks across the term (see clashes.ts for the rules). */
  async clashes(facultyId: number, termId: number) {
    await ownedTerm(facultyId, termId);
    const [events, sessions] = await Promise.all([
      prisma.calendarEvent.findMany({ where: { termId }, include: { course: { select: { courseCode: true } } } }),
      prisma.classSession.findMany({ where: { termId }, select: { id: true, date: true, startTime: true, endTime: true, status: true, courseId: true, courseLabel: true, section: true, plannedTopics: true, coveredTopics: true } }),
    ]);
    return detectClashes(
      events.map((e) => ({ ...e, courseLabel: e.course?.courseCode ?? null })),
      sessions.map((s) => ({ ...s, plannedTopics: (s.plannedTopics as string[] | null) ?? null, coveredTopics: (s.coveredTopics as string[] | null) ?? null }))
    );
  },

  async workload(facultyId: number, termId: number) {
    const term = await ownedTerm(facultyId, termId);
    const sessions = await prisma.classSession.findMany({ where: { termId }, select: { date: true, startTime: true, endTime: true, status: true, courseLabel: true, section: true, kind: true, rescheduledFromId: true, plannedWeek: true } });
    return { termId, termName: term.name, ...computeWorkload(term, sessions) };
  },

  ...calendarFeed,

  freeRooms(query: Parameters<typeof departmentRoutineService.freeRooms>[0]) {
    return departmentRoutineService.freeRooms(query);
  },

  ...sessionActions,

  async today(facultyId: number, date = todayIso()) {
    const term = await this.activeTerm(facultyId);
    if (!term) return { term: null, date, sessions: [], upcoming: [] };
    const [sessions, upcoming, debt] = await Promise.all([
      prisma.classSession.findMany({ where: { termId: term.id, date }, orderBy: { startTime: "asc" }, include: { course: { select: { id: true, courseCode: true, courseName: true } } } }),
      prisma.classSession.findMany({ where: { termId: term.id, date: { gt: date, lte: addDays(date, 7) }, status: { in: ["SCHEDULED", "MAKEUP"] } }, orderBy: [{ date: "asc" }, { startTime: "asc" }], take: 8 }),
      this.makeupDebt(facultyId, term.id),
    ]);
    // Attach last log of the same course so the briefing says "last time you covered…".
    const withLast = await Promise.all(
      sessions.map(async (s) => {
        const last = s.courseId
          ? await prisma.classSession.findFirst({ where: { courseId: s.courseId, status: "HELD", date: { lt: date } }, orderBy: { date: "desc" }, select: { date: true, coveredTopics: true, notes: true } })
          : null;
        return { ...s, lastLog: last };
      })
    );
    return { term, date, sessions: withLast, upcoming, makeupDebt: debt.total };
  },

  /** Planned (lecture plan weeks) vs covered (session logs) for one course in the active term. */
  async pace(facultyId: number, courseId: number) {
    const course = await prisma.course.findFirst({ where: { id: courseId, facultyId }, select: { id: true, courseCode: true } });
    if (!course) throw new AppError("Course not found", 404);
    const term = await this.activeTerm(facultyId);
    const plan = await prisma.lecturePlan.findFirst({ where: { courseId }, orderBy: { createdAt: "desc" } });
    const planWeeks = ((plan?.planJson as { weeks?: Array<{ week: number; title: string; topics: string[] }> } | null)?.weeks ?? []).slice().sort((a, b) => a.week - b.week);
    const plannedTopics = planWeeks.flatMap((w) => w.topics);
    if (!term) return { courseId, term: null, planId: plan?.id ?? null, plannedTopics, coveredTopics: [], remainingTopics: plannedTopics, sessions: { total: 0, held: 0, remaining: 0, lost: 0 }, expectedCoveredByNow: 0, deltaTopics: 0, status: "NO_TERM" as const, note: "Create a term to track pace." };

    const sessions = await prisma.classSession.findMany({ where: { termId: term.id, courseId, kind: { in: ["LECTURE", "LAB", "TUTORIAL", "OTHER"] } }, orderBy: [{ date: "asc" }, { startTime: "asc" }] });
    const today = todayIso();
    const covered = new Set<string>();
    for (const s of sessions) for (const t of (s.coveredTopics as string[] | null) ?? []) covered.add(normalizeText(t));
    const coveredTopics = plannedTopics.filter((t) => covered.has(normalizeText(t)));
    const remainingTopics = plannedTopics.filter((t) => !covered.has(normalizeText(t)));
    const teaching = sessions.filter((s) => ["SCHEDULED", "MAKEUP", "HELD"].includes(s.status));
    const held = sessions.filter((s) => s.status === "HELD").length;
    const past = teaching.filter((s) => s.date < today).length;
    const remaining = teaching.filter((s) => s.date >= today).length;
    const lost = sessions.filter((s) => ["CANCELLED", "HOLIDAY"].includes(s.status) && !sessions.some((m) => m.rescheduledFromId === s.id)).length;
    const perSession = teaching.length ? plannedTopics.length / teaching.length : 0;
    const expectedCoveredByNow = Math.round(perSession * past);
    const deltaTopics = coveredTopics.length - expectedCoveredByNow;
    const canFinish = remaining > 0 ? remainingTopics.length / remaining : remainingTopics.length ? Infinity : 0;
    const status: "AHEAD" | "ON_TRACK" | "BEHIND" | "AT_RISK" | "NO_PLAN" = !plannedTopics.length ? "NO_PLAN" : canFinish > perSession * 1.6 ? "AT_RISK" : deltaTopics < -Math.max(2, perSession * 2) ? "BEHIND" : deltaTopics > perSession * 2 ? "AHEAD" : "ON_TRACK";
    return {
      courseId,
      term: { id: term.id, name: term.name },
      planId: plan?.id ?? null,
      plannedTopics,
      coveredTopics,
      remainingTopics,
      sessions: { total: teaching.length, held, past, remaining, lost },
      expectedCoveredByNow,
      deltaTopics,
      topicsPerRemainingSession: remaining ? Math.round((remainingTopics.length / remaining) * 10) / 10 : null,
      status,
      note:
        status === "NO_PLAN"
          ? "Generate a lecture plan for this course to track pace against it."
          : status === "AT_RISK"
            ? `${remainingTopics.length} topics left for ${remaining} sessions — the plan will not finish without compressing or dropping topics.`
            : `${coveredTopics.length}/${plannedTopics.length} planned topics logged as covered; ${held} classes logged, ${lost} lost without make-up.`,
    };
  },

  replan(facultyId: number, input: z.infer<typeof replanSchema>) {
    return tracedAnalysis(async () => {
      const pace = await this.pace(facultyId, input.courseId);
      if (!pace.term) throw new AppError("Create a term first", 400);
      if (!pace.plannedTopics.length) throw new AppError("Generate a lecture plan first", 400);
      const today = todayIso();
      const [remainingSessions, events, course] = await Promise.all([
        prisma.classSession.findMany({ where: { termId: pace.term.id, courseId: input.courseId, date: { gte: today }, status: { in: ["SCHEDULED", "MAKEUP"] } }, orderBy: [{ date: "asc" }, { startTime: "asc" }] }),
        prisma.calendarEvent.findMany({ where: { termId: pace.term.id, kind: { in: ["EXAM_WEEK", "DEADLINE"] } } }),
        prisma.course.findUniqueOrThrow({ where: { id: input.courseId }, select: { courseCode: true } }),
      ]);
      if (!remainingSessions.length) throw new AppError("No remaining scheduled sessions for this course", 422);
      const { consensus } = await runLlmAnalysis(
        PACE_REPLAN_PROMPT,
        [
          {
            courseLabel: course.courseCode,
            remainingTopics: pace.remainingTopics,
            coveredTopics: pace.coveredTopics,
            remainingSessions: remainingSessions.map((s) => ({ sessionId: s.id, date: s.date, startTime: s.startTime, endTime: s.endTime, kind: s.kind })),
            assessments: events.map((e) => ({ date: e.date, title: e.title })),
            facultyNote: input.note,
          },
        ],
        paceReplanResponseSchema
      );
      const valid = new Set(remainingSessions.map((s) => s.id));
      const assignments = consensus.sessions.filter((s) => valid.has(s.sessionId));
      if (input.apply) {
        await prisma.$transaction(assignments.map((a) => prisma.classSession.update({ where: { id: a.sessionId }, data: { plannedTopics: a.topics } })));
        await auditService.recordAuditLog({ userId: facultyId, action: "Faculty applied AI re-plan", document: `course:${input.courseId}` });
      }
      return { ...consensus, sessions: assignments, applied: input.apply, remainingSessions: remainingSessions.length };
    });
  },

  noticeDraft(facultyId: number, sessionId: number, input: z.infer<typeof noticeSchema>) {
    return tracedAnalysis(async () => {
      const session = await ownedSession(facultyId, sessionId);
      const [makeup, teacher] = await Promise.all([
        prisma.classSession.findFirst({ where: { rescheduledFromId: sessionId } }),
        prisma.user.findUniqueOrThrow({ where: { id: facultyId }, select: { name: true } }),
      ]);
      const action = makeup ? "RESCHEDULE" : session.status === "CANCELLED" || session.status === "HOLIDAY" ? "CANCEL" : "ROOM_CHANGE";
      const { consensus } = await runLlmAnalysis(
        CLASS_NOTICE_PROMPT,
        [
          {
            channel: input.channel,
            action,
            courseLabel: session.courseLabel,
            section: session.section,
            original: { date: session.date, startTime: session.startTime, endTime: session.endTime, room: session.room },
            replacement: makeup ? { date: makeup.date, startTime: makeup.startTime, endTime: makeup.endTime, room: makeup.room } : null,
            reason: session.reason,
            plannedTopics: (session.plannedTopics as string[] | null) ?? undefined,
            teacherName: teacher.name,
          },
        ],
        classNoticeResponseSchema,
        { temperature: 0.4 }
      );
      return consensus;
    });
  },

};
