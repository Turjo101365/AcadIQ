import { RagSource } from "../../../services/aiService";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  grounded?: boolean;
  sources?: RagSource[];
  timestamp: string;
}

export const SUMMARY_TYPES = [
  { value: "detailed", label: "Detailed Summary", hint: "Comprehensive academic breakdown" },
  { value: "short", label: "Short Summary", hint: "1-2 focused paragraphs" },
  { value: "key_points", label: "Key Takeaways", hint: "Core points and findings" },
  { value: "important_concepts", label: "Important Concepts", hint: "Key terminology and formulas" },
  { value: "topic_summary", label: "Topic/Chapter Summary", hint: "Organized by units/sections" },
];
