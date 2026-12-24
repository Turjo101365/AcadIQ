import type { CopilotRetrieval } from "./explain";

export interface CopilotChatResponse {
  sessionId: number;
  title: string;
  courseId: number;
  message: string;
  answer: string;
  reasoning: string;
  confidence: number;
  sources: string[];
  retrieval?: CopilotRetrieval;
  createdAt: string;
}

export interface CopilotMessageRecord {
  id: number;
  sessionId: number;
  role: "USER" | "ASSISTANT";
  content: string;
  aiReasoning: string | null;
  confidence: string | number | null;
  createdAt: string;
}

export interface CopilotSessionSummary {
  id: number;
  userId: number;
  courseId: number | null;
  examId: number | null;
  title: string;
  createdAt: string;
  updatedAt: string;
  course?: { courseCode: string; courseName: string } | null;
  _count?: { messages: number };
}

export interface CopilotSessionDetail extends CopilotSessionSummary {
  messages: CopilotMessageRecord[];
}
