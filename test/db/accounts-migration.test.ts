// 036_accounts makes each of you an account. Run against a database built by
// the migrations before it: the shared password is carried to everyone
// already here, still to be replaced by their own; sessions, no one's, go;
// and a database that already holds more than the two allowed still opens.

import { Database } from "bun:sqlite";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { MIGRATIONS_DIR, migrate } from "../../src/db/migrations/migrate";
import { PeopleRepo } from "../../src/db/models/people/repo";

const sql = Object.fromEntries(
  readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith(".sql") && f < "037")
    .map((f) => [f, readFileSync(join(MIGRATIONS_DIR, f), "utf8")])
);
const before = Object.fromEntries(Object.entries(sql).filter(([f]) => f < "036"));

function seeded(people: [string, string, string][]) {
  const db = new Database(":memory:");
  migrate(db, { sources: before });
  for (const [id, name, role] of people) db.run("INSERT INTO person (id, name, role, created_at) VALUES (?, ?, ?, ?)", [id, name, role, `2026-10-0${id}`]);
  db.run("INSERT INTO password (id, hash, set_at) VALUES (1, '$argon2id$shared', 'x')");
  db.run("INSERT INTO session (token_hash, created_at, last_seen_at) VALUES ('abc', 'x', 'x')");
  migrate(db, { sources: sql });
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
