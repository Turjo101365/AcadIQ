export * from "./documents";
export * from "./explain";
export * from "./analysis";
export * from "./reports";
export * from "./copilot";
export * from "./marks";
export * from "./planning";
export * from "./timetable";
export * from "./sessions";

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
