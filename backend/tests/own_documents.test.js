const test = require("node:test");
const assert = require("node:assert/strict");
const { prisma } = require("../dist/database/prismaClient");
const { aiController } = require("../dist/controllers/ai.controller");

prisma.document.findUnique = async ({ where }) => (where.id === 7 ? { id: 7, userId: 1, filePath: "", title: "Exam", _count: { chunks: 0, questions: 0 } } : null);
prisma.document.delete = async () => assert.fail("must not delete");
prisma.generatedQuestion.findUnique = async () => ({ id: 3, userId: null, document: { userId: 1 } });
prisma.generatedQuestion.delete = async () => assert.fail("must not delete");

const run = async (action, userId, extra) => {
  let error = null;
  const res = { status: () => res, json: () => res };
  await aiController[action]({ user: { userId }, params: {}, query: {}, body: {}, ...extra }, res, (e) => (error = e));
  return error?.status ?? null;
};

test("another teacher's document cannot be opened, summed up, asked about or deleted", async () => {
  assert.equal(await run("getDocument", 2, { params: { id: "7" } }), 404);
  assert.equal(await run("deleteDocument", 2, { params: { id: "7" } }), 404);
  assert.equal(await run("summarizePdf", 2, { body: { documentId: 7, type: "short" } }), 404);
  assert.equal(await run("askPdf", 2, { body: { documentId: 7, question: "What is in question 1?" } }), 404);
  assert.equal(await run("generateCourseQuestions", 2, { body: { documentId: 7 } }), 404);
  assert.equal(await run("deleteQuestion", 2, { params: { id: "3" } }), 403);
});

test("the owner can open the document", async () => {
  assert.equal(await run("getDocument", 1, { params: { id: "7" } }), null);
});
