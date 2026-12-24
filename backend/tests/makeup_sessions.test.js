const test = require("node:test");
const assert = require("node:assert/strict");
const { prisma } = require("../dist/database/prismaClient");
const { sessionActions } = require("../dist/services/schedule/sessions");

/** The original class on 13 September was moved; session 2 is its make-up. */
function calendar(events = []) {
  const rows = new Map([
    [1, { id: 1, termId: 5, slotId: 9, date: "2026-09-13", status: "RESCHEDULED", rescheduledFromId: null }],
    [2, { id: 2, termId: 5, slotId: null, date: "2026-09-16", status: "MAKEUP", rescheduledFromId: 1 }],
    [3, { id: 3, termId: 5, slotId: null, date: "2026-09-17", status: "MAKEUP", rescheduledFromId: null }],
  ]);
  const term = { id: 5, facultyId: 1, startDate: "2026-09-06", endDate: "2026-10-03" };
  const find = async ({ where }) => {
    const row = [...rows.values()].find((r) => (where.id ? r.id === where.id : r.rescheduledFromId === where.rescheduledFromId));
    return row ? { ...row, term } : null;
  };
  prisma.classSession.findFirst = find;
  prisma.classSession.findUniqueOrThrow = find;
  prisma.classSession.delete = async ({ where }) => rows.delete(where.id);
  prisma.classSession.update = async ({ where, data }) => Object.assign(rows.get(where.id), data);
  prisma.calendarEvent.findMany = async () => events;
  prisma.$transaction = (steps) => Promise.all(steps);
  return rows;
}

test("deleting a make-up class puts the original back among the classes that are owed", async () => {
  const rows = calendar();
  await sessionActions.deleteSession(1, 2);
  assert.equal(rows.has(2), false);
  assert.equal(rows.get(1).status, "CANCELLED");
  // and now the teacher can hold it after all
  await sessionActions.restoreSession(1, 1);
  assert.equal(rows.get(1).status, "SCHEDULED");
});

test("a class that was lost to a holiday goes back to being a holiday", async () => {
  const rows = calendar([{ date: "2026-09-12", endDate: "2026-09-14", kind: "HOLIDAY", title: "Break" }]);
  await sessionActions.deleteSession(1, 2);
  assert.equal(rows.get(1).status, "HOLIDAY");
});

test("deleting an extra class changes nothing else", async () => {
  const rows = calendar();
  await sessionActions.deleteSession(1, 3);
  assert.equal(rows.has(3), false);
  assert.equal(rows.get(1).status, "RESCHEDULED");
});

test("the daily email also lists make-up classes that were not logged", async () => {
  const { digestService } = require("../dist/services/schedule/digest.service");
  const { scheduleService } = require("../dist/services/schedule/schedule.service");
  scheduleService.today = async () => ({ term: { id: 5, name: "Fall" }, sessions: [], makeupDebt: 0 });
  const rows = calendar();
  prisma.classSession.findMany = async ({ where }) =>
    [...rows.values()].filter((r) => (where.status.in ?? [where.status]).includes(r.status) && r.date >= where.date.gte && (!where.date.lt || r.date < where.date.lt));
  assert.deepEqual((await digestService.build(1, "2026-09-18")).unlogged.map((r) => r.id), [2, 3]);
});
