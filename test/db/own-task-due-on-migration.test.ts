// 043_own_task_due_on keeps a task of your own by the day it's due, not its
// week: one kept by its week is due by that week's last day. Run against a
// database built by the migrations before it, the way a household's real one is.

import { Database } from "bun:sqlite";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { MIGRATIONS_DIR, migrate } from "../../src/db/migrations/migrate";
import { placeOf } from "../../src/lib/timeline";

const sql = Object.fromEntries(
  readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith(".sql") && f < "044")
    .map((f) => [f, readFileSync(join(MIGRATIONS_DIR, f), "utf8")])
);
const before = Object.fromEntries(Object.entries(sql).filter(([f]) => f < "043"));

function oldDatabase(dueDate: string | null): Database {
  const db = new Database(":memory:");
  migrate(db, { sources: before });
  db.run("INSERT INTO settings (id, due_date, updated_at) VALUES (1, ?, 'x')", [dueDate]);
  db.run(
    `INSERT INTO own_task (id, title, week, created_at) VALUES
      ('a', 'Ask about the cot', 30, '2026-10-01T09:00:00.000Z'),
      ('b', 'Book the tour', 1, '2026-10-02T09:00:00.000Z'),
      ('c', 'Pack', 42, '2026-10-03T09:00:00.000Z')`
  );
  return db;
}

test("a task kept by its week is due by that week's last day, and stays in that week", () => {
  const db = oldDatabase("2027-03-01");
  migrate(db, { sources: sql });
  const rows = db.query<{ id: string; title: string; due_on: string; created_at: string }, []>("SELECT * FROM own_task ORDER BY id").all();
  expect(rows).toEqual([
    { id: "a", title: "Ask about the cot", due_on: "2026-12-27", created_at: "2026-10-01T09:00:00.000Z" },
    { id: "b", title: "Book the tour", due_on: "2026-06-07", created_at: "2026-10-02T09:00:00.000Z" },
    { id: "c", title: "Pack", due_on: "2027-03-21", created_at: "2026-10-03T09:00:00.000Z" },
  ]);
  expect(rows.map((r) => placeOf(r.due_on as `${number}-${number}-${number}`, "2027-03-01"))).toEqual([30, 1, 42]);
});

test("with no due date to count from, a task is due the day it was added", () => {
  const db = oldDatabase(null);
  migrate(db, { sources: sql });
  expect(db.query("SELECT id, due_on FROM own_task ORDER BY id").all()).toEqual([
    { id: "a", due_on: "2026-10-01" },
    { id: "b", due_on: "2026-10-02" },
    { id: "c", due_on: "2026-10-03" },
  ]);
});
