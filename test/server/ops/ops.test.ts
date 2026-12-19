import { describe, expect, test } from "vitest";
import { builtInItems } from "../../../src/content";
import { FeelingsRepo } from "../../../src/db/models/feelings/repo";
import { ListsRepo } from "../../../src/db/models/lists/repo";
import { PeopleRepo } from "../../../src/db/models/people/repo";
import { QuestionsRepo } from "../../../src/db/models/questions/repo";
import { type Act, Refused, refusalOf } from "../../../src/server/ops/act";
import { addAppointment, deleteAppointment, editAppointment } from "../../../src/server/ops/appointments";
import { setSkipped, setTracked } from "../../../src/server/ops/checklist";
import { deleteFeeling } from "../../../src/server/ops/journal";
import { addLine } from "../../../src/server/ops/lists";
import { addQuestion, moveQuestion } from "../../../src/server/ops/questions";
import { useTestDb } from "../../db/helpers";

// The rules both doors keep (src/server/ops/): the app's server functions and
// Claude's tools call these, so what's checked here holds for both.
const db = useTestDb();
const at = new Date("2026-11-10T09:00:00");

function acting(): Act {
  const sam = new PeopleRepo(db()).add("Sam", "carrying", "$argon2id$test");
  return { db: db(), personId: sam.id, at };
}

function appointment(act: Act, day: string) {
  return addAppointment(act, { id: crypto.randomUUID(), title: "Midwife", day, time: null, place: null, notes: null });
}

describe("questions", () => {
  test("go to an appointment still ahead, today's included, and not one that has been", () => {
    const act = acting();
    const today = appointment(act, "2026-11-10");
    const past = appointment(act, "2026-11-09");
    expect(addQuestion(act, { id: crypto.randomUUID(), text: "Iron?", appointmentId: today.id }).kept).toBe(true);
    expect(() => addQuestion(act, { id: crypto.randomUUID(), text: "Sleep?", appointmentId: past.id })).toThrow(Refused);
  });

  test("are judged as it stood when the save was made, not when it arrives", () => {
    const act = acting();
    const monday = appointment(act, "2026-11-10");
    const made = { ...act, at: new Date("2026-11-10T20:00:00") };
    expect(addQuestion(made, { id: crypto.randomUUID(), text: "Iron?", appointmentId: monday.id }).kept).toBe(true);
  });

  test("to an appointment taken away meanwhile are kept for none, to be moved", () => {
    const act = acting();
    const gone = appointment(act, "2026-11-12");
    deleteAppointment(act, gone.id);
    const { question } = addQuestion(act, { id: crypto.randomUUID(), text: "Iron?", appointmentId: gone.id });
    expect(new QuestionsRepo(db()).list().find((q) => q.id === question.id)?.appointmentId).toBeNull();
  });

  test("aren't kept twice while one in the same words is open, and a save sent twice is the same one", () => {
    const act = acting();
    const next = appointment(act, "2026-11-12");
    const id = crypto.randomUUID();
    addQuestion(act, { id, text: "Is iron OK?", appointmentId: next.id });
    const again = addQuestion(act, { id: crypto.randomUUID(), text: "is iron ok", appointmentId: next.id });
    expect(again).toMatchObject({ kept: false, question: { id } });
    expect(addQuestion(act, { id, text: "Is iron OK?", appointmentId: next.id }).question.id).toBe(id);
    expect(new QuestionsRepo(db()).list()).toHaveLength(1);
  });

  test("move only while still to ask, and only to one ahead", () => {
    const act = acting();
    const next = appointment(act, "2026-11-12");
    const past = appointment(act, "2026-11-01");
    const { question } = addQuestion(act, { id: crypto.randomUUID(), text: "Iron?", appointmentId: next.id });
    expect(() => moveQuestion(act, question.id, past.id)).toThrow(Refused);
    new QuestionsRepo(db()).markAsked(question.id, "fine", at);
    expect(() => moveQuestion(act, question.id, next.id)).toThrow(Refused);
  });
});

test("an appointment taken away meanwhile can't be changed", () => {
  const act = acting();
  const gone = appointment(act, "2026-11-12");
  deleteAppointment(act, gone.id);
  const { id, day, time, place, notes } = gone;
  expect(() => editAppointment(act, { id, title: "Scan", day, time, place, notes })).toThrow(Refused);
  expect(deleteAppointment(act, gone.id)).toBeNull();
});

describe("the to do", () => {
  const untracked = builtInItems.find((i) => !i.core && !i.private && !i.extra && i.tasks.length > 0)!;

  test("a task is said not for us only while its entry is tracked; bringing one back always works", () => {
    const act = acting();
    const task = untracked.tasks[0]!.id;
    expect(() => setSkipped(act, task, true)).toThrow(Refused);
    setSkipped(act, task, false);
    setTracked(act, untracked.id, true);
    setSkipped(act, task, true);
  });

  test("only an entry with tasks is tracked, never a private one", () => {
    const act = acting();
    const secret = builtInItems.find((i) => i.private)!;
    expect(() => setTracked(act, secret.id, true)).toThrow(Refused);
    expect(() => setTracked(act, "no-such-entry", true)).toThrow(Refused);
  });
});

test("a line goes on a list that's there, in one of its sections; on the shopping, one of your own too", () => {
  const act = acting();
  expect(() => addLine(act, { id: crypto.randomUUID(), listId: "no-such-list", title: "Cot", section: null })).toThrow(Refused);
  expect(() => addLine(act, { id: crypto.randomUUID(), listId: "shopping", title: "Cot", section: "nowhere" })).toThrow(Refused);
  const nursery = new ListsRepo(db()).addSection({ id: crypto.randomUUID(), title: "The nursery" });
  expect(addLine(act, { id: crypto.randomUUID(), listId: "shopping", title: "Paint", section: nursery.id })).toMatchObject({ section: nursery.id });
  expect(() => addLine(act, { id: crypto.randomUUID(), listId: "bag", title: "Paint", section: nursery.id })).toThrow(Refused);
});

test("a feeling is taken back only by its own person", () => {
  const act = acting();
  const jo = new PeopleRepo(db()).add("Jo", "partner", "$argon2id$test");
  const theirs = new FeelingsRepo(db()).add({ id: crypto.randomUUID(), day: "2026-11-10", time: null, step: "low", words: [], note: null }, jo.id, at);
  expect(() => deleteFeeling(act, theirs.id)).toThrow(Refused);
  expect(deleteFeeling({ ...act, personId: jo.id }, theirs.id)).toMatchObject({ id: theirs.id });
});

test("a refusal, or input that doesn't fit, is words; any other fault isn't", () => {
  const act = acting();
  let caught: unknown;
  try {
    appointment(act, "not a day");
  } catch (error) {
    caught = error;
  }
  expect(refusalOf(caught)).toContain("day");
  expect(refusalOf(new Refused("No."))).toBe("No.");
  expect(refusalOf(new Error("disk full"))).toBeNull();
});
