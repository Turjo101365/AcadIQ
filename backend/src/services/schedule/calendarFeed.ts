import { randomBytes } from "node:crypto";
import { prisma } from "../../database/prismaClient";
import { AppError } from "../../middleware/error.middleware";
import { env } from "../../config/env";
import { auditService } from "../audit.service";
import { buildIcs } from "./ics";
import { ownedTerm } from "./ownership";

export const calendarFeed = {
  // ---- Public calendar feed ----
  async feedUrl(facultyId: number, termId: number, rotate = false) {
    const term = await ownedTerm(facultyId, termId);
    let token = term.feedToken;
    if (!token || rotate) {
      token = randomBytes(24).toString("hex");
      await prisma.term.update({ where: { id: termId }, data: { feedToken: token } });
      if (rotate) await auditService.recordAuditLog({ userId: facultyId, action: "Faculty rotated calendar feed link", document: `term:${termId}` });
    }
    return { termId, url: `${env.apiPublicUrl}/api/schedule/feed/${token}.ics`, rotated: rotate };
  },

  async revokeFeed(facultyId: number, termId: number) {
    await ownedTerm(facultyId, termId);
    await prisma.term.update({ where: { id: termId }, data: { feedToken: null } });
    return { termId, revoked: true };
  },

  async icsByToken(token: string) {
    if (!/^[a-f0-9]{48}$/.test(token)) throw new AppError("Calendar not found", 404);
    const term = await prisma.term.findUnique({ where: { feedToken: token }, select: { id: true, facultyId: true } });
    if (!term) throw new AppError("Calendar not found", 404);
    return this.ics(term.facultyId, term.id);
  },

  async ics(facultyId: number, termId: number) {
    const term = await ownedTerm(facultyId, termId);
    const [sessions, assessments] = await Promise.all([
      prisma.classSession.findMany({ where: { termId, status: { in: ["SCHEDULED", "MAKEUP", "HELD", "CANCELLED"] } }, orderBy: { date: "asc" } }),
      prisma.calendarEvent.findMany({ where: { termId, kind: "ASSESSMENT" }, include: { course: { select: { courseCode: true } } } }),
    ]);
    const content = buildIcs(`AcadIQ · ${term.name}`, [
      ...sessions.map((s) => ({
        uid: `acadiq-session-${s.id}@acadiq`,
        date: s.date,
        startTime: s.startTime,
        endTime: s.endTime,
        summary: `${s.status === "CANCELLED" ? "[CANCELLED] " : s.status === "MAKEUP" ? "[MAKE-UP] " : ""}${s.courseLabel}${s.section ? ` (${s.section})` : ""}${s.kind !== "LECTURE" ? ` · ${s.kind.toLowerCase()}` : ""}`,
        description: [(s.plannedTopics as string[] | null)?.length ? `Planned: ${(s.plannedTopics as string[]).join(", ")}` : null, s.reason ? `Note: ${s.reason}` : null].filter(Boolean).join("\n") || undefined,
        location: s.room,
        status: (s.status === "CANCELLED" ? "CANCELLED" : "CONFIRMED") as "CANCELLED" | "CONFIRMED",
      })),
      ...assessments.map((a) => ({
        uid: `acadiq-assessment-${a.id}@acadiq`,
        date: a.date,
        startTime: a.startTime ?? "09:00",
        endTime: a.endTime ?? "10:00",
        summary: `[ASSESSMENT] ${a.title}${a.course ? ` · ${a.course.courseCode}` : ""}${a.section ? ` (${a.section})` : ""}`,
        location: null,
        status: "CONFIRMED" as const,
      })),
    ]);
    return { filename: `${term.name.replace(/[^\w-]+/g, "_")}.ics`, content };
  },
};
