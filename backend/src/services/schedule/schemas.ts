import { z } from "zod";
import { isValidIsoDate, toMinutes, MAX_TERM_DAYS, spanDays, MAX_EVENT_DAYS } from "./dates";

const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "HH:MM expected");

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "YYYY-MM-DD expected").refine(isValidIsoDate, "YYYY-MM-DD expected");

const timeRange = <T extends { startTime: string; endTime: string }>(v: T) => toMinutes(v.endTime) > toMinutes(v.startTime);

const termBase = z.object({
  name: z.string().trim().min(2).max(80),
  startDate: isoDate,
  endDate: isoDate,
});

export const termSchema = termBase
  .refine((v) => v.endDate > v.startDate, { message: "endDate must be after startDate", path: ["endDate"] })
  .refine((v) => spanDays(v.startDate, v.endDate) <= MAX_TERM_DAYS, { message: `A term cannot exceed ${MAX_TERM_DAYS} days`, path: ["endDate"] });

// `.partial()` cannot carry termSchema's cross-field refinements: either date may
// be absent on a PATCH, so the rule is only decidable once merged with the stored
// term. This checks the both-present case for a well-shaped 422; `updateTerm`
// performs the authoritative check against the merged dates.
export const termUpdateSchema = termBase
  .partial()
  .extend({ isActive: z.boolean().optional() })
  .strict()
  .superRefine((v, ctx) => {
    if (!v.startDate || !v.endDate) return;
    if (v.endDate <= v.startDate) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "endDate must be after startDate", path: ["endDate"] });
    } else if (spanDays(v.startDate, v.endDate) > MAX_TERM_DAYS) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: `A term cannot exceed ${MAX_TERM_DAYS} days`, path: ["endDate"] });
    }
  });

export const slotSchema = z
  .object({
    courseId: z.coerce.number().int().positive().nullable().optional(),
    courseLabel: z.string().trim().min(1).max(120),
    section: z.string().trim().max(40).nullable().optional(),
    dayOfWeek: z.coerce.number().int().min(0).max(6),
    startTime: hhmm,
    endTime: hhmm,
    room: z.string().trim().max(60).nullable().optional(),
    kind: z.enum(["LECTURE", "LAB", "TUTORIAL", "OFFICE_HOUR", "OTHER"]).default("LECTURE"),
    source: z.enum(["MANUAL", "AI_IMPORT"]).default("MANUAL"),
  })
  .refine(timeRange, { message: "endTime must be after startTime", path: ["endTime"] });

export type SlotInput = z.infer<typeof slotSchema>;

export const slotsBulkSchema = z.object({ slots: z.array(slotSchema).min(1).max(80), replace: z.boolean().default(false) });

export const eventBaseSchema = z.object({
  date: isoDate,
  endDate: isoDate.nullable().optional(),
  kind: z.enum(["HOLIDAY", "EXAM_WEEK", "DEADLINE", "ASSESSMENT", "OTHER"]),
  title: z.string().trim().min(1).max(160),
  courseId: z.coerce.number().int().positive().nullable().optional(),
  section: z.string().trim().max(40).nullable().optional(),
  startTime: hhmm.nullable().optional(),
  endTime: hhmm.nullable().optional(),
});

export const eventSchema = eventBaseSchema
  .refine((v) => !v.endDate || v.endDate >= v.date, { message: "endDate must be on or after date", path: ["endDate"] })
  .refine((v) => !v.endDate || spanDays(v.date, v.endDate) <= MAX_EVENT_DAYS, {
    message: `An event cannot exceed ${MAX_EVENT_DAYS} days`,
    path: ["endDate"],
  })
  .refine((v) => !(v.startTime && v.endTime) || toMinutes(v.endTime) > toMinutes(v.startTime), { message: "endTime must be after startTime", path: ["endTime"] });

export const eventsBulkSchema = z.object({ events: z.array(eventSchema).min(1).max(100) });

export const sessionCreateBaseSchema = z.object({
  courseId: z.coerce.number().int().positive().nullable().optional(),
  courseLabel: z.string().trim().min(1).max(120),
  section: z.string().trim().max(40).nullable().optional(),
  date: isoDate,
  startTime: hhmm,
  endTime: hhmm,
  room: z.string().trim().max(60).nullable().optional(),
  kind: z.enum(["LECTURE", "LAB", "TUTORIAL", "OFFICE_HOUR", "OTHER"]).default("LECTURE"),
  plannedTopics: z.array(z.string().trim().min(1).max(200)).max(12).optional(),
});

export const sessionCreateSchema = sessionCreateBaseSchema.refine(timeRange, { message: "endTime must be after startTime", path: ["endTime"] });

export const sessionUpdateSchema = z
  .object({
    date: isoDate.optional(),
    startTime: hhmm.optional(),
    endTime: hhmm.optional(),
    room: z.string().trim().max(60).nullable().optional(),
    plannedTopics: z.array(z.string().trim().min(1).max(200)).max(12).optional(),
    status: z.enum(["SCHEDULED", "HELD"]).optional(),
  })
  .strict();

export const cancelSchema = z.object({ reason: z.string().trim().max(255).optional() });

export const rescheduleBaseSchema = z.object({
  date: isoDate,
  startTime: hhmm,
  endTime: hhmm,
  room: z.string().trim().max(60).nullable().optional(),
  reason: z.string().trim().max(255).optional(),
});

export const rescheduleSchema = rescheduleBaseSchema.refine(timeRange, { message: "endTime must be after startTime", path: ["endTime"] });

export const logSchema = z.object({
  coveredTopics: z.array(z.string().trim().min(1).max(200)).max(20),
  notes: z.string().trim().max(2000).optional(),
  materialIds: z.array(z.coerce.number().int().positive()).max(20).optional(),
});

export const rangeQuerySchema = z.object({
  from: isoDate.optional(),
  to: isoDate.optional(),
  courseId: z.coerce.number().int().positive().optional(),
});

export const noticeSchema = z.object({ channel: z.enum(["EMAIL", "CHAT"]).default("CHAT") });

export const replanSchema = z.object({ courseId: z.coerce.number().int().positive(), note: z.string().trim().max(1000).optional(), apply: z.boolean().default(false) });
