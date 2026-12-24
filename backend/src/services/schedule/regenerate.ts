import { Prisma } from "@prisma/client";
import { prisma } from "../../database/prismaClient";
import { AppError } from "../../middleware/error.middleware";
import { MAX_TERM_DAYS, spanDays } from "./dates";
import { generateSessions } from "./sessionGenerator";

export async function regenerate(termId: number) {
  const [term, slots, events] = await Promise.all([
    prisma.term.findUniqueOrThrow({ where: { id: termId } }),
    prisma.classSlot.findMany({ where: { termId } }),
    prisma.calendarEvent.findMany({ where: { termId } }),
  ]);
  // A term stored before the span caps existed can still hold an impossible range.
  // The backstop in eachDate keeps that from exhausting the heap; translating it
  // here turns an opaque 500 into something the faculty can act on, and editing the
  // term's dates repairs it.
  let generated;
  try {
    generated = generateSessions(term, slots, events);
  } catch (error) {
    if (error instanceof RangeError) {
      throw new AppError(
        `This term spans ${Math.round(spanDays(term.startDate, term.endDate))} days, which is beyond the ${MAX_TERM_DAYS}-day limit. Edit the term's start and end dates to continue.`,
        422,
        { startDate: term.startDate, endDate: term.endDate }
      );
    }
    throw error;
  }
  // Keep every session the faculty has touched (cancelled/held/rescheduled/logged/manual); recreate only untouched generated ones.
  await prisma.$transaction(async (tx) => {
    const touched = await tx.classSession.findMany({
      where: { termId, OR: [{ slotId: null }, { status: { notIn: ["SCHEDULED", "HOLIDAY"] } }, { loggedAt: { not: null } }, { plannedTopics: { not: Prisma.DbNull } }] },
      select: { id: true, slotId: true, date: true },
    });
    const keep = new Set(touched.map((s) => `${s.slotId}|${s.date}`));
    // Untouched generated rows (including ones orphaned by a deleted slot) are rebuilt from scratch.
    await tx.classSession.deleteMany({ where: { termId, rescheduledFromId: null, status: { in: ["SCHEDULED", "HOLIDAY"] }, loggedAt: null, plannedTopics: { equals: Prisma.DbNull } } });
    const rows = generated.filter((g) => !keep.has(`${g.slotId}|${g.date}`)).map((g) => ({ termId, ...g }));
    for (let i = 0; i < rows.length; i += 500) await tx.classSession.createMany({ data: rows.slice(i, i + 500) });
  });
  return prisma.classSession.count({ where: { termId } });
}
