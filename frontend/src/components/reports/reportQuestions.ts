import { Course } from "../../types";

export interface ResolvedQuestion {
  text: string;
  paperLabel: string;
}

export function buildQuestionLookup(course?: Course): Map<number, ResolvedQuestion> {
  const map = new Map<number, ResolvedQuestion>();
  for (const paper of course?.questionPapers ?? []) {
    for (const question of paper.questions ?? []) {
      map.set(question.id, {
        text: question.questionText,
        paperLabel: `${course?.courseCode ?? ""} ${paper.semester} ${paper.year}`.trim(),
      });
    }
  }
  return map;
}
