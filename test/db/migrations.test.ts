// The migrations that move or reshape what a household already has, each run
// against a database built by the ones before it, with the old rows in it, the
// way a real one is. A migration that only adds a table needs no test here.
import type { Database } from "bun:sqlite";
import { describe, expect, test } from "vitest";
import { PeopleRepo } from "../../src/db/models/people/repo";
import { placeOf } from "../../src/lib/timeline";
import { databaseBefore } from "./helpers";

describe("006 phase", () => {
  // It renames stored words: own tasks' "before" phase, and the "stage" answer.
  function oldDatabase(profile: object) {
    const { db, upgrade } = databaseBefore(6);
    db.run("INSERT INTO household (id, updated_at, profile) VALUES (1, 'x', ?)", [JSON.stringify(profile)]);
    db.run("INSERT INTO own_task (id, title, phase, week, created_at) VALUES ('a', 'Get cover', 'before', NULL, 'x'), ('b', 'Pack', 'pregnancy', 36, 'x')");
    return { db, upgrade };
  }

  const profileOf = (db: Database) => JSON.parse(db.query<{ profile: string }, []>("SELECT profile FROM household").get()!.profile);

  test("an own task due before a pregnancy is due in preconception", () => {
    const { db, upgrade } = oldDatabase({});
    upgrade();
    expect(db.query("SELECT id, phase, week FROM own_task ORDER BY id").all()).toEqual([
      { id: "a", phase: "preconception", week: null },
      { id: "b", phase: "pregnancy", week: 36 },
    ]);
  });

  test.each([
    ["trying", "not-yet"],
    ["pregnant", "yes"],
  ])("the stage answer %s becomes expecting: %s, and the other answers stay", (old, answer) => {
    const { db, upgrade } = oldDatabase({ stage: old, cover: "no" });
    upgrade();
    expect(profileOf(db)).toEqual({ expecting: answer, cover: "no" });
  });

  test("a household that never answered keeps no answer", () => {
    const { db, upgrade } = oldDatabase({ cover: "yes" });
    upgrade();
    expect(profileOf(db)).toEqual({ cover: "yes" });
  });
});

describe("007 pregnancy only", () => {
  // It folds getting ready and the weeks after the birth into the pregnancy: own tasks become
  // pregnancy weeks, and the birth date and the "expecting yet?" answer go.
  function oldDatabase() {
    const { db, upgrade } = databaseBefore(7);
    db.run("INSERT INTO household (id, due_date, birth_date, updated_at, profile) VALUES (1, '2027-03-01', '2027-02-20', 'x', ?)", [
      JSON.stringify({ expecting: "yes", cover: "no" }),
    ]);
    db.run(
      `INSERT INTO own_task (id, title, phase, week, created_at) VALUES
        ('a', 'Get cover', 'preconception', NULL, 'x'),
        ('b', 'Pack', 'pregnancy', 36, 'x'),
        ('c', 'Register', 'postpartum', 3, 'x')`
    );
    return { db, upgrade };
  }

  test("own tasks land on a pregnancy week: getting ready's at 1, the newborn's at 42", () => {
    const { db, upgrade } = oldDatabase();
    upgrade();
    expect(db.query("SELECT * FROM own_task ORDER BY id").all()).toEqual([
      { id: "a", title: "Get cover", week: 1, created_at: "x" },
      { id: "b", title: "Pack", week: 36, created_at: "x" },
      { id: "c", title: "Register", week: 42, created_at: "x" },
    ]);
  });

  test("the birth date and the expecting answer go; the due date and other answers stay", () => {
    const { db, upgrade } = oldDatabase();
    upgrade();
    const row = db.query<Record<string, unknown>, []>("SELECT * FROM household").get()!;
    expect(row).not.toHaveProperty("birth_date");
    expect(row.due_date).toBe("2027-03-01");
    expect(JSON.parse(row.profile as string)).toEqual({ cover: "no" });
  });

  test("an own task's week is 1 to 42", () => {
    const { db, upgrade } = oldDatabase();
    upgrade();
    expect(() => db.run("INSERT INTO own_task (id, title, week, created_at) VALUES ('d', 'D', 43, 'x')")).toThrow(/CHECK/);
  });
});

describe("008 facts", () => {
  // It moves the household's answers, a JSON object on its row, into the answer table, as the
  // household's, and drops the column.
  test("each answer becomes the household's, answered when the household was last saved", () => {
    const { db, upgrade } = databaseBefore(8);
    db.run("INSERT INTO household (id, updated_at, profile) VALUES (1, '2026-10-01T00:00:00.000Z', ?)", [JSON.stringify({ cover: "no", state: "vic" })]);
    upgrade();

    const rows = db.query<Record<string, unknown>, []>("SELECT * FROM answer ORDER BY question").all();
    expect(rows.map(({ id: _, ...r }) => r)).toEqual([
      { question: "cover", about: "household", value: "no", answered_by: null, answered_at: "2026-10-01T00:00:00.000Z" },
      { question: "state", about: "household", value: "vic", answered_by: null, answered_at: "2026-10-01T00:00:00.000Z" },
    ]);
    for (const r of rows) expect(r.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(db.query<Record<string, unknown>, []>("SELECT * FROM household").get()).not.toHaveProperty("profile");
  });
});

describe("012 settings", () => {
  // It rebuilds the household table as settings, keeping its row.
  test("the household's row becomes the settings row, and the household table goes", () => {
    const { db, upgrade } = databaseBefore(12);
    db.run("INSERT INTO household (id, due_date, baby, onboarded_at, updated_at) VALUES (1, '2027-04-01', 'girl', '2026-10-01', '2026-10-02')");
    upgrade();

    expect(db.query("SELECT * FROM settings").all()).toEqual([
      { id: 1, due_date: "2027-04-01", baby: "girl", onboarded_at: "2026-10-01", updated_at: "2026-10-02" },
    ]);
    expect(db.query("SELECT name FROM sqlite_master WHERE name = 'household'").get()).toBeNull();
    expect(() => db.run("INSERT INTO settings (id, updated_at) VALUES (2, 'x')")).toThrow(/CHECK/);
  });
});

describe("014 answer once", () => {
  // It turns 'household' answers into ones naming nobody, a null `about`, and keeps the rest as they
  // were.
  test("an answer asked once names nobody, and one of each of you keeps whose", () => {
    const { db, upgrade } = databaseBefore(14);
    db.run(
      "INSERT INTO answer (id, question, about, value, answered_at) VALUES ('a', 'cover', 'household', 'no', 'x'), ('b', 'work', 'partner', 'employee', 'y')"
    );
    upgrade();

    expect(db.query("SELECT id, question, about, value, answered_at FROM answer ORDER BY id").all()).toEqual([
      { id: "a", question: "cover", about: null, value: "no", answered_at: "x" },
      { id: "b", question: "work", about: "partner", value: "employee", answered_at: "y" },
    ]);
    expect(() => db.run("INSERT INTO answer (id, question, about, answered_at) VALUES ('c', 'cover', 'household', 'x')")).toThrow(/CHECK/);
    expect(db.query("SELECT name FROM sqlite_master WHERE name = 'answer_latest'").get()).not.toBeNull();
  });
});

describe("018 movement", () => {
  // It rebuilds journal_entry so a movement can have no words and be marked as different.
  test("the notes already kept come through as they were, none of them different", () => {
    const { db, upgrade } = databaseBefore(18);
    db.run("INSERT INTO person (id, name, role, created_at) VALUES ('p', 'Sam', 'carrying', 'x')");
    db.run(
      "INSERT INTO journal_entry (id, kind, day, time, body, by, created_at, edited_by, edited_at) VALUES ('a', 'note', '2026-10-30', '07:30', 'First kick!', 'p', 'x', 'p', 'y')"
    );
    upgrade();

    expect(db.query("SELECT * FROM journal_entry").all()).toEqual([
      { id: "a", kind: "note", day: "2026-10-30", time: "07:30", body: "First kick!", different: 0, by: "p", created_at: "x", edited_by: "p", edited_at: "y" },
    ]);
    expect(db.query("SELECT name FROM sqlite_master WHERE name = 'journal_entry_day'").get()).not.toBeNull();
    db.run("INSERT INTO journal_entry (id, kind, day, time, body, different, created_at) VALUES ('b', 'movement', '2026-10-30', '21:00', '', 1, 'x')");
    // Its person still goes as a note's does.
    db.run("PRAGMA foreign_keys = ON");
    db.run("DELETE FROM person WHERE id = 'p'");
    expect(db.query("SELECT by FROM journal_entry WHERE id = 'a'").get()).toEqual({ by: null });
  });
});

describe("022 journal story", () => {
  // It rebuilds journal_entry so a note can be a letter.
  test("the notes and movements already kept come through as they were", () => {
    const { db, upgrade } = databaseBefore(22);
    db.run("INSERT INTO journal_entry (id, kind, day, time, body, different, created_at) VALUES ('a', 'note', '2026-10-30', '07:30', 'First kick!', 0, 'x')");
    db.run("INSERT INTO journal_entry (id, kind, day, time, body, different, created_at) VALUES ('b', 'movement', '2026-10-30', '21:00', '', 1, 'x')");
    upgrade();
    expect(db.query("SELECT id, kind, body, different FROM journal_entry ORDER BY id").all()).toEqual([
      { id: "a", kind: "note", body: "First kick!", different: 0 },
      { id: "b", kind: "movement", body: "", different: 1 },
    ]);
    expect(db.query("SELECT name FROM sqlite_master WHERE name = 'journal_entry_day'").get()).not.toBeNull();
    db.run("INSERT INTO journal_entry (id, kind, day, time, body, created_at) VALUES ('c', 'letter', '2026-10-30', NULL, 'Dear you', 'x')");
  });
});

describe("023 question source", () => {
  // It adds where a question came from and who added it.
  test("the questions already kept come through, from no entry and by nobody", () => {
    const { db, upgrade } = databaseBefore(23);
    db.run("INSERT INTO question (id, text, answer, asked_at, created_at) VALUES ('a', 'Is the RSV vaccine free?', 'Yes', 'y', 'x')");
    upgrade();
    expect(db.query("SELECT id, text, answer, item_id, by FROM question").all()).toEqual([
      { id: "a", text: "Is the RSV vaccine free?", answer: "Yes", item_id: null, by: null },
    ]);
  });
});

describe("028 meal train into help", () => {
  // It folds the Meal train extra into Lining up help: a choice made for the meal train carries
  // over, on if either was on, and its row goes.
  function folded(rows: [string, 0 | 1, string][]) {
    const { db, upgrade } = databaseBefore(28);
    for (const [id, on, at] of rows) db.run('INSERT INTO extra (id, "on", changed_at) VALUES (?, ?, ?)', [id, on, at]);
    upgrade();
    return db.query('SELECT id, "on" AS "on", changed_at FROM extra ORDER BY id').all();
  }

  test("the meal train turned on turns Lining up help on", () => {
    expect(folded([["meal-train", 1, "b"]])).toEqual([{ id: "help-network", on: 1, changed_at: "b" }]);
    expect(
      folded([
        ["meal-train", 1, "b"],
        ["help-network", 0, "a"],
      ])
    ).toEqual([{ id: "help-network", on: 1, changed_at: "b" }]);
  });

  test("Lining up help's own choice stands otherwise", () => {
    expect(
      folded([
        ["meal-train", 0, "b"],
        ["help-network", 1, "a"],
      ])
    ).toEqual([{ id: "help-network", on: 1, changed_at: "a" }]);
    expect(folded([["meal-train", 0, "b"]])).toEqual([{ id: "help-network", on: 0, changed_at: "b" }]);
    expect(
      folded([
        ["help-network", 0, "a"],
        ["nursery", 1, "a"],
      ])
    ).toEqual([
      { id: "help-network", on: 0, changed_at: "a" },
      { id: "nursery", on: 1, changed_at: "a" },
    ]);
  });
});

describe("036 accounts", () => {
  // It makes each of you an account: the shared password is carried to everyone already here, still
  // to be replaced by their own; sessions, no one's, go; and a database that already holds more than
  // the two allowed still opens.
  function seeded(people: [string, string, string][]) {
    const { db, upgrade } = databaseBefore(36);
    for (const [id, name, role] of people) db.run("INSERT INTO person (id, name, role, created_at) VALUES (?, ?, ?, ?)", [id, name, role, `2026-10-0${id}`]);
    db.run("INSERT INTO password (id, hash, set_at) VALUES (1, '$argon2id$shared', 'x')");
    db.run("INSERT INTO session (token_hash, created_at, last_seen_at) VALUES ('abc', 'x', 'x')");
    upgrade();
    return db;
  }

  test("the shared password is carried to each of you, as your own", () => {
    const db = seeded([
      ["1", "Sam", "carrying"],
      ["2", "Jason", "partner"],
    ]);
    const people = new PeopleRepo(db);
    expect(people.passwordHash("1")).toBe("$argon2id$shared");
    expect(people.passwordHash("2")).toBe("$argon2id$shared");
    expect(db.query("SELECT count(*) AS n FROM session").get()).toEqual({ n: 0 });
    expect(db.query("SELECT name FROM sqlite_master WHERE name = 'password'").get()).toBeNull();
  });

  test("a database holding two in one role still opens, and nobody more can join", () => {
    const db = seeded([
      ["1", "Jason", "carrying"],
      ["2", "Cindy", "carrying"],
    ]);
    const people = new PeopleRepo(db);
    expect(people.list().map((p) => p.name)).toEqual(["Jason", "Cindy"]);
    expect(people.openRole()).toBeNull();
    expect(() => people.add("Kim", "partner", "$argon2id$test")).toThrow(/two people at most/);
  });
});

describe("040 tidy", () => {
  // It clears what later changes left behind: a first put aside goes, a marked one keeps its words,
  // and a day is required.
  test("a first put aside goes, a marked one keeps its words, and the rest left behind is dropped", () => {
    const { db, upgrade } = databaseBefore(40);
    db.exec("PRAGMA foreign_keys = ON");
    db.run("INSERT INTO person (id, name, role, created_at, password_hash, password_set_at) VALUES ('1', 'Sam', 'carrying', 'x', 'h', 'x')");
    db.run("INSERT INTO first_mark (key, day, by, created_at) VALUES ('first-kick', '2026-07-14', '1', 'x'), ('showing', NULL, '1', 'x')");
    db.run("INSERT INTO first_words (key, by, body, edited_at) VALUES ('first-kick', '1', 'On the couch', 'x')");
    db.run("INSERT INTO journal_seen (person_id, seen_at) VALUES ('1', 'x')");
    upgrade();

    expect(db.query("SELECT key, day FROM first_mark").all()).toEqual([{ key: "first-kick", day: "2026-07-14" }]);
    expect(db.query("SELECT key, body FROM first_words").all()).toEqual([{ key: "first-kick", body: "On the couch" }]);
    expect(() => db.run("INSERT INTO first_mark (key, day, created_at) VALUES ('heartbeat', NULL, 'x')")).toThrow(/NOT NULL/);
    // The words still follow their first.
    db.run("DELETE FROM first_mark WHERE key = 'first-kick'");
    expect(db.query("SELECT count(*) AS n FROM first_words").get()).toEqual({ n: 0 });
    expect(db.query("SELECT name FROM sqlite_master WHERE name = 'journal_seen'").get()).toBeNull();
    expect(db.query("SELECT password_hash AS hash FROM person").get()).toEqual({ hash: "h" });
    expect(db.query("PRAGMA foreign_key_check").all()).toEqual([]);
  });
});

describe("043 own task due on", () => {
  // It keeps a task of your own by the day it's due, not its week: one kept by its week is due by
  // that week's last day.
  function oldDatabase(dueDate: string | null) {
    const { db, upgrade } = databaseBefore(43);
    db.run("INSERT INTO settings (id, due_date, updated_at) VALUES (1, ?, 'x')", [dueDate]);
    db.run(
      `INSERT INTO own_task (id, title, week, created_at) VALUES
        ('a', 'Ask about the cot', 30, '2026-10-01T09:00:00.000Z'),
        ('b', 'Book the tour', 1, '2026-10-02T09:00:00.000Z'),
        ('c', 'Pack', 42, '2026-10-03T09:00:00.000Z')`
    );
    return { db, upgrade };
  }

  test("a task kept by its week is due by that week's last day, and stays in that week", () => {
    const { db, upgrade } = oldDatabase("2027-03-01");
    upgrade();
    const rows = db.query<{ id: string; title: string; due_on: string; created_at: string }, []>("SELECT * FROM own_task ORDER BY id").all();
    expect(rows).toEqual([
      { id: "a", title: "Ask about the cot", due_on: "2026-12-27", created_at: "2026-10-01T09:00:00.000Z" },
      { id: "b", title: "Book the tour", due_on: "2026-06-07", created_at: "2026-10-02T09:00:00.000Z" },
      { id: "c", title: "Pack", due_on: "2027-03-21", created_at: "2026-10-03T09:00:00.000Z" },
    ]);
    expect(rows.map((r) => placeOf(r.due_on as `${number}-${number}-${number}`, "2027-03-01"))).toEqual([30, 1, 42]);
  });

  test("with no due date to count from, a task is due the day it was added", () => {
    const { db, upgrade } = oldDatabase(null);
    upgrade();
    expect(db.query("SELECT id, due_on FROM own_task ORDER BY id").all()).toEqual([
      { id: "a", due_on: "2026-10-01" },
      { id: "b", due_on: "2026-10-02" },
      { id: "c", due_on: "2026-10-03" },
    ]);
  });
});

describe("044 shopping, and 045 out and about", () => {
  // It makes the Planner's lists one, the shopping: `baby` is `shopping`, the freezer meals a
  // section of it, and each list of your own a section of your own, keeping its id, its lines and
  // their marks. The bag's own lines stay on the bag.
  const NURSERY = "11111111-1111-4111-8111-111111111111";

  function oldDatabase() {
    const { db, upgrade } = databaseBefore(44);
    db.run(`INSERT INTO own_list (id, title, by, created_at) VALUES ('${NURSERY}', 'The nursery', NULL, '2026-10-01T09:00:00.000Z')`);
    db.run(
      `INSERT INTO own_line (id, list_id, title, section, by, created_at) VALUES
        ('a', '${NURSERY}', 'Paint', NULL, NULL, '2026-10-01T09:00:00.000Z'),
        ('b', 'baby', 'Bouncer', 'sleep', NULL, '2026-10-02T09:00:00.000Z'),
        ('c', 'baby', 'Hooks', NULL, NULL, '2026-10-03T09:00:00.000Z'),
        ('d', 'freezer-meals', 'Lasagne', NULL, NULL, '2026-10-04T09:00:00.000Z'),
        ('e', 'freezer-meals', 'Flour', 'pantry', NULL, '2026-10-05T09:00:00.000Z'),
        ('f', 'bag', 'Lip balm', 'for-her', NULL, '2026-10-06T09:00:00.000Z')`
    );
    db.run("INSERT INTO list_mark (line_id, state, updated_at) VALUES ('a', 'got', 'x'), ('get-car-seat', 'arranged', 'x')");
    return { db, upgrade };
  }

  test("a list of your own is a section of your own on the shopping, with its lines and their marks", () => {
    const { db, upgrade } = oldDatabase();
    upgrade();
    expect(db.query("SELECT id, title, created_at FROM own_section").all()).toEqual([
      { id: NURSERY, title: "The nursery", created_at: "2026-10-01T09:00:00.000Z" },
    ]);
    expect(db.query("SELECT id, list_id, section FROM own_line ORDER BY id").all()).toEqual([
      { id: "a", list_id: "shopping", section: NURSERY },
      { id: "b", list_id: "shopping", section: "sleep" },
      { id: "c", list_id: "shopping", section: null },
      { id: "d", list_id: "shopping", section: "freezer" },
      { id: "e", list_id: "shopping", section: "freezer" },
      { id: "f", list_id: "bag", section: "for-her" },
    ]);
    expect(db.query("SELECT line_id, state FROM list_mark ORDER BY line_id").all()).toEqual([
      { line_id: "a", state: "got" },
      { line_id: "get-car-seat", state: "arranged" },
    ]);
    expect(db.query("SELECT name FROM sqlite_master WHERE name = 'own_list'").all()).toEqual([]);
  });

  test("045: a line of your own that was out and about goes to the pram", () => {
    const { db, upgrade } = oldDatabase();
    db.run(`INSERT INTO own_line (id, list_id, title, section, by, created_at) VALUES ('g', 'baby', 'Rain cover', 'out-and-about', NULL, 'x')`);
    upgrade(45);
    expect(db.query("SELECT list_id, section FROM own_line WHERE id = 'g'").get()).toEqual({ list_id: "shopping", section: "pram" });
  });
});
