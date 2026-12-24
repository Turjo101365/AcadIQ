export * from "./documents";
export * from "./explain";
export * from "./analysis";
export * from "./reports";
export * from "./copilot";
export * from "./marks";
export * from "./planning";
export * from "./timetable";
import type { SessionStatus, SlotKind, Term } from "./timetable";

/* ---------- Assistant ---------- */

export interface AssistantPendingAction {
  index: number;
  tool: string;
  args: Record<string, unknown>;
  label: string;
  why: string;
  mutating: boolean;
}

export interface AssistantChatReply {
  reply: string;
  followUpQuestion: string | null;
  navigate: string | null;
  pendingActions: AssistantPendingAction[];
  actionToken: string | null;
  results: Array<{ tool: string; label: string; ok: boolean; result?: unknown; error?: string }>;
  rejected: Array<{ tool: string; reason: string }>;
  context: { today: string; term: string | null; makeupDebt: number };
}

export interface AssistantExecuteResult {
  results: Array<{ index: number; tool: string; ok: boolean; skipped?: boolean; result?: unknown; error?: string }>;
  summary: string;
}

export interface ClassSession {
  id: number;
  termId: number;
  slotId: number | null;
  courseId: number | null;
  courseLabel: string;
  section: string | null;
  date: string;
  startTime: string;
  endTime: string;
  room: string | null;
  kind: SlotKind;
  status: SessionStatus;
  reason: string | null;
  rescheduledFromId: number | null;
  plannedWeek: number | null;
  plannedTopics: string[] | null;
  coveredTopics: string[] | null;
  notes: string | null;
  materialIds: number[] | null;
  loggedAt: string | null;
  course?: { id: number; courseCode: string; courseName: string } | null;
}

export interface FreeSlotCandidate {
  date: string;
  startTime: string;
  endTime: string;
  room: string | null;
  score: number;
  reasons: string[];
}

export interface MakeupDebt {
  total: number;
  courses: Array<{ courseId: number | null; courseLabel: string; owed: Array<Pick<ClassSession, "id" | "date" | "startTime" | "endTime" | "status" | "reason" | "section" | "courseLabel">> }>;
}

export interface TodayBriefing {
  term: Term | null;
  date: string;
  sessions: Array<ClassSession & { lastLog: { date: string; coveredTopics: string[] | null; notes: string | null } | null }>;
  upcoming: ClassSession[];
  makeupDebt?: number;
}

export interface PaceReport {
  courseId: number;
  term: { id: number; name: string } | null;
  planId: number | null;
  plannedTopics: string[];
  coveredTopics: string[];
  remainingTopics: string[];
  sessions: { total: number; held: number; past?: number; remaining: number; lost: number };
  expectedCoveredByNow: number;
  deltaTopics: number;
  topicsPerRemainingSession?: number | null;
  status: "AHEAD" | "ON_TRACK" | "BEHIND" | "AT_RISK" | "NO_PLAN" | "NO_TERM";
  note: string;
}

export interface ReplanResult {
  sessions: Array<{ sessionId: number; date: string; topics: string[]; note: string | null }>;
  dropped: string[];
  compressed: string[];
  summary: string;
  applied: boolean;
  remainingSessions: number;
}

export interface ClassNotice {
  channel: "EMAIL" | "CHAT";
  subject: string | null;
  body: string;
}
