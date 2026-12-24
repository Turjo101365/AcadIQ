/** Letters and digits of any script, lower case; everything else becomes one space. */
export const normalizeText = (text: string) => text.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();

const normCode = (text: string) => text.normalize("NFC").toUpperCase().replace(/[^\p{L}\p{M}\p{N}]/gu, "");

/** The course whose code is in the label of a class; the longest code wins, so "CSE 1101" is not taken for "CSE 110". */
export function matchCourse<T extends { courseCode: string }>(courses: T[], label: string): T | null {
  const target = normCode(label);
  const hits = courses.filter((c) => normCode(c.courseCode) && target.includes(normCode(c.courseCode)));
  const rank = (c: T) => (target.startsWith(normCode(c.courseCode)) ? 1000 : 0) + normCode(c.courseCode).length;
  return hits.sort((a, b) => rank(b) - rank(a))[0] ?? null;
}
