// The migration runner itself (src/db/migrations/migrate.ts), and the
// database the server opens with it. Every other test starts from a copy
// already migrated (./template.ts), so what only shows on a first start, or
// on a database from another version, is checked here.
import { Database } from "bun:sqlite";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, inject, test, vi } from "vitest";
import { databasePath } from "../../src/db/connection/open";
import { appliedMigrations, listMigrationsFrom, migrate } from "../../src/db/migrations/migrate";

const ONE = { "001_cot.sql": "CREATE TABLE cot (id INTEGER)" };
const TWO = { ...ONE, "002_pram.sql": "CREATE TABLE pram (id INTEGER)" };
const tables = (db: Database) =>
  db
    .query<{ name: string; sql: string }, []>("SELECT name, sql FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' ORDER BY name")
    .all()
    .map((t) => `${t.name}: ${t.sql}`);

test("each runs once, in order, and only the new ones the next time", () => {
  const db = new Database(":memory:");
  expect(migrate(db, { sources: ONE }).map((m) => m.id)).toEqual([1]);
  expect(migrate(db, { sources: TWO }).map((m) => m.id)).toEqual([2]);
  expect(migrate(db, { sources: TWO })).toEqual([]);
  expect([...appliedMigrations(db)]).toEqual([
    [1, "cot"],
    [2, "pram"],
  ]);
});

test("one that fails leaves nothing of itself, and the ones before it stay", () => {
  const db = new Database(":memory:");
  const broken = { ...ONE, "002_pram.sql": "CREATE TABLE pram (id INTEGER); INSERT INTO nowhere VALUES (1)" };
  expect(() => migrate(db, { sources: broken })).toThrow(/nowhere/);
  expect([...appliedMigrations(db).keys()]).toEqual([1]);
  // Put right, it runs whole.
  expect(migrate(db, { sources: TWO }).map((m) => m.id)).toEqual([2]);
});

test("an older version refuses a newer one's database, and changes nothing", () => {
  const db = new Database(":memory:");
  migrate(db, { sources: TWO });
  const before = tables(db);
  expect(() => migrate(db, { sources: ONE })).toThrow("Migration 2 (pram) is recorded but missing");
  expect(() => migrate(db, { sources: { ...ONE, "002_stroller.sql": "" } })).toThrow('recorded as "pram"');
  expect(tables(db)).toEqual(before);
});

test("two files with one number are refused; a file that isn't a migration is passed over", () => {
  expect(() => listMigrationsFrom(["001_cot.sql", "001_pram.sql"])).toThrow("Duplicate migration id 1");
  expect(listMigrationsFrom(["README.md", "002_pram.sql", "001_cot.sql"]).map((m) => m.id)).toEqual([1, 2]);
});

test("a first start makes the folder and the database, by the migrations the server carries in its own bundle", async () => {
  const dir = mkdtempSync(join(tmpdir(), "expecting-first-start-"));
  const data = join(dir, "data");
  vi.stubEnv("DATA_DIR", data);
  vi.resetModules();
  const { getDb, closeDb } = await import("../../src/server/core/db");
  try {
    const db = getDb();
    expect(existsSync(databasePath(data))).toBe(true);
    expect(getDb()).toBe(db);
    // The same as the source tree's, which the rest of the suite runs on.
    const migrated = new Database(inject("migrated"), { readonly: true });
    expect(tables(db)).toEqual(tables(migrated));
    migrated.close();
  } finally {
    closeDb();
    vi.unstubAllEnvs();
    rmSync(dir, { recursive: true, force: true });
  }
});
