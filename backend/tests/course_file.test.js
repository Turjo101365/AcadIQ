const test = require("node:test");
const assert = require("node:assert/strict");
const JSZip = require("jszip");
const { prisma } = require("../dist/database/prismaClient");
const { courseRepository } = require("../dist/repositories/course.repository");
const { blueprintService } = require("../dist/services/blueprint.service");
const { auditService } = require("../dist/services/audit.service");
const { courseFileService } = require("../dist/services/courseFile.service");
const { parseMarksCsv } = require("../dist/services/marks/itemAnalysis");
const { toCsv } = require("../dist/utils/csv");

const paper = (id, extra) => ({ id, year: 2026, semester: "Fall", originalName: "exam.pdf", filePath: `/nowhere/${id}.pdf`, reports: [], _count: { studentMarks: 1 }, ...extra });

async function courseFile(papers, { marks = [], sessions = [] } = {}) {
  courseRepository.findOwnedById = async () => ({ id: 1 });
  blueprintService.get = async () => ({ isDefault: true });
  auditService.recordAuditLog = async () => {};
  prisma.course.findUniqueOrThrow = async () => ({ id: 1, courseCode: "CSE 301", courseName: "Automata", syllabusDocuments: [], courseOutcomes: [], questionPapers: papers, rubrics: [], lecturePlans: [] });
  prisma.studentMark.findMany = async ({ where }) => marks.filter((m) => m.paperId === where.paperId);
  prisma.term.findFirst = async () => (sessions.length ? { id: 5, name: "Fall 2026", startDate: "2026-09-06", endDate: "2026-10-03" } : null);
  prisma.classSession.findMany = async () => sessions;
  for (const model of ["rubric", "lecturePlan"]) {
    if (!prisma[model]) continue;
    prisma[model].findMany = async () => [];
    prisma[model].findFirst = async () => null;
  }
  return JSZip.loadAsync((await courseFileService.build(1, 1)).buffer);
}

test("toCsv quotes only where a spreadsheet needs it", () => {
  assert.equal(toCsv([["a", 1, null, 0], ['say "hi"', "x, y", "line\nbreak", "সেট"]]), '\uFEFFa,1,,0\r\n"say ""hi""","x, y","line\nbreak",সেট\r\n');
});

test("quotes and commas in the class notes and room stay in their column", async () => {
  const zip = await courseFile([], {
    sessions: [{ date: "2026-09-06", startTime: "09:00", endTime: "10:30", room: "Lab 2, Annex", status: "HELD", courseLabel: "CSE301", section: null, kind: "LECTURE", plannedTopics: ['The "pumping" lemma'], coveredTopics: null, notes: "Ran late" }],
  });
  const csv = await zip.file("06-schedule/Fall 2026-sessions.csv").async("string");
  assert.equal(csv.split("\r\n")[1], '2026-09-06,09:00,10:30,"Lab 2, Annex",HELD,"The ""pumping"" lemma",,Ran late');
});

test("the exported marks can be uploaded again", async () => {
  const mark = (studentIdentifier, sequenceNumber, marks) => ({ paperId: 1, studentIdentifier, marks, question: { sequenceNumber } });
  const zip = await courseFile([paper(1)], { marks: [mark('Ana "A", B', 1, 7.5), mark('Ana "A", B', 2, 4), mark("রহিম", 1, 9)] });
  const { rows } = parseMarksCsv(await zip.file("03-papers/2026-Fall/marks.csv").async("string"));
  assert.deepEqual(rows.map((r) => [r.student, ...r.marks.values()]), [['Ana "A", B', 7.5, 4], ["রহিম", 9, 0]]);
});

test("two papers of one semester keep their own files and marks", async () => {
  const mark = (paperId, marks) => ({ paperId, studentIdentifier: "S1", marks, question: { sequenceNumber: 1 } });
  const zip = await courseFile([paper(1), paper(2), paper(3, { year: 2025 })], { marks: [mark(1, 4), mark(2, 9), mark(3, 6)] });
  const q1 = async (folder) => parseMarksCsv(await zip.file(`03-papers/${folder}/marks.csv`).async("string")).rows[0].marks.get(1);
  assert.deepEqual(await Promise.all(["2026-Fall-paper-1", "2026-Fall-paper-2", "2025-Fall"].map(q1)), [4, 9, 6]);
});

test("Bangla names stay readable inside the ZIP", async () => {
  const zip = await courseFile([paper(1, { semester: "শরৎ", originalName: "প্রশ্ন ১.pdf", filePath: __filename })], { marks: [{ paperId: 1, studentIdentifier: "S1", marks: 1, question: { sequenceNumber: 1 } }] });
  assert.ok(zip.file("03-papers/2026-শরৎ/প্রশ্ন ১.pdf"));
});
