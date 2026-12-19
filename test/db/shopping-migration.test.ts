// 044_shopping makes the Planner's lists one, the shopping: `baby` is
// `shopping`, the freezer meals a section of it, and each list of your own a
// section of your own, keeping its id, its lines and their marks. The bag's
// own lines stay on the bag. Run against a database built by the migrations
// before it, the way a household's real one is.

import { Database } from "bun:sqlite";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { MIGRATIONS_DIR, migrate } from "../../src/db/migrations/migrate";

const sql = Object.fromEntries(
  readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith(".sql") && f < "045")
    .map((f) => [f, readFileSync(join(MIGRATIONS_DIR, f), "utf8")])
);
const before = Object.fromEntries(Object.entries(sql).filter(([f]) => f < "044"));

const NURSERY = "11111111-1111-4111-8111-111111111111";

function oldDatabase(): Database {
  const db = new Database(":memory:");
  migrate(db, { sources: before });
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
  return db;
}

test("a list of your own is a section of your own on the shopping, with its lines and their marks", () => {
  const db = oldDatabase();
  migrate(db, { sources: sql });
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
  const db = oldDatabase();
  db.run(`INSERT INTO own_line (id, list_id, title, section, by, created_at) VALUES ('g', 'baby', 'Rain cover', 'out-and-about', NULL, 'x')`);
  const all = Object.fromEntries(
    readdirSync(MIGRATIONS_DIR)
      .filter((f) => f.endsWith(".sql") && f < "046")
      .map((f) => [f, readFileSync(join(MIGRATIONS_DIR, f), "utf8")])
  );
  migrate(db, { sources: all });
  expect(db.query("SELECT list_id, section FROM own_line WHERE id = 'g'").get()).toEqual({ list_id: "shopping", section: "pram" });
});
