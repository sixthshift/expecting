import { expect, test } from "vitest";
import { ListsRepo } from "../../src/db/models/lists/repo";
import { PeopleRepo } from "../../src/db/models/people/repo";
import { useTestDb } from "./helpers";

const db = useTestDb();

const SECTION = "11111111-1111-4111-8111-111111111111";
const LINE = "22222222-2222-4222-8222-222222222222";
const AT = new Date("2026-11-01T00:00:00Z");

test("a section of your own, a line in it, renamed and changed, by its phone's ids, once however often it's sent", () => {
  const repo = new ListsRepo(db());
  repo.addSection({ id: SECTION, title: "The nursery" }, null, AT);
  repo.addSection({ id: SECTION, title: "Again" }, null, AT);
  repo.addLine({ id: LINE, listId: "shopping", title: "Hooks", section: SECTION }, null, AT);
  repo.addLine({ id: LINE, listId: "shopping", title: "Again" }, null, AT);
  repo.renameSection(SECTION, "The baby's room");
  repo.changeLine(LINE, { title: "Wall hooks", section: SECTION });
  expect(repo.all()).toEqual({
    ownSections: [{ id: SECTION, title: "The baby's room", by: null, createdAt: AT.toISOString() }],
    ownLines: [{ id: LINE, listId: "shopping", title: "Wall hooks", section: SECTION, by: null, createdAt: AT.toISOString() }],
    marks: {},
  });
  expect(repo.hasSection(SECTION)).toBe(true);
  expect(repo.hasLine(LINE)).toBe(true);
});

test("a mark says who set it last; how is kept only once got, words are trimmed, and with neither a state nor words it goes", () => {
  const sam = new PeopleRepo(db()).add("Sam", "carrying", "$argon2id$test");
  const repo = new ListsRepo(db());
  repo.mark("get-car-seat", { state: "arranged", how: "bought", note: "  Mum's lending hers " }, sam.id, AT);
  expect(repo.all().marks).toEqual({
    "get-car-seat": { lineId: "get-car-seat", state: "arranged", how: null, note: "Mum's lending hers", by: sam.id, updatedAt: AT.toISOString() },
  });
  repo.mark("get-car-seat", { state: "got", how: "borrowed", note: "Mum's lending hers" }, null, AT);
  expect(repo.all().marks["get-car-seat"]).toMatchObject({ state: "got", how: "borrowed", by: null });
  repo.mark("get-car-seat", { state: null, note: "newborn size" }, null, AT);
  expect(repo.all().marks["get-car-seat"]).toMatchObject({ state: null, how: null, note: "newborn size" });
  repo.mark("get-car-seat", { state: null, note: "  " }, null, AT);
  expect(repo.all().marks).toEqual({});
});

test("deleting a line deletes its mark; deleting a section, its lines and their marks", () => {
  const repo = new ListsRepo(db());
  const other = "33333333-3333-4333-8333-333333333333";
  repo.addSection({ id: SECTION, title: "The nursery" });
  repo.addLine({ id: LINE, listId: "shopping", title: "Hooks", section: SECTION });
  repo.addLine({ id: other, listId: "shopping", title: "Bouncer", section: "sleep" });
  repo.mark(LINE, { state: "got" });
  repo.mark(other, { state: "got" });
  repo.mark("get-car-seat", { state: "got" });
  repo.deleteSection(SECTION);
  expect(repo.all().ownSections).toEqual([]);
  expect(repo.all().ownLines.map((l) => l.id)).toEqual([other]);
  expect(Object.keys(repo.all().marks).sort()).toEqual([other, "get-car-seat"].sort());
  repo.deleteLine(other);
  expect(Object.keys(repo.all().marks)).toEqual(["get-car-seat"]);
});

test("a person forgotten leaves their sections, lines and marks, by nobody", () => {
  const people = new PeopleRepo(db());
  const sam = people.add("Sam", "carrying", "$argon2id$test");
  const repo = new ListsRepo(db());
  repo.addSection({ id: SECTION, title: "The nursery" }, sam.id);
  repo.mark("get-car-seat", { state: "got" }, sam.id);
  db().run("DELETE FROM person WHERE id = ?", [sam.id]);
  expect(repo.all().ownSections[0]!.by).toBeNull();
  expect(repo.all().marks["get-car-seat"]!.by).toBeNull();
});

test("the store refuses a mark with nothing in it, and how without got", () => {
  expect(() => db().run("INSERT INTO list_mark (line_id, state, note, updated_at) VALUES ('a', NULL, NULL, 'x')")).toThrow(/CHECK/);
  expect(() => db().run("INSERT INTO list_mark (line_id, state, how, updated_at) VALUES ('a', 'arranged', 'bought', 'x')")).toThrow(/CHECK/);
});
