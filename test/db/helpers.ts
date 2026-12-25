import { Database } from "bun:sqlite";
import { copyFileSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, inject } from "vitest";
import { databasePath, openDatabase } from "../../src/db/connection/open";
import { listMigrationsFrom, MIGRATIONS_DIR, type MigrationSources, migrate } from "../../src/db/migrations/migrate";

/** A temp directory holding a copy of the migrated, empty database (./template.ts), as DATA_DIR would. Remove it afterwards. */
export function freshDataDir(): string {
  const dir = mkdtempSync(join(tmpdir(), "expecting-test-"));
  copyFileSync(inject("migrated"), databasePath(dir));
  return dir;
}

/** A fresh, migrated database per test, in a temp directory removed afterwards. */
export function useTestDb(): () => Database {
  let dir: string;
  let db: Database;
  beforeEach(() => {
    dir = freshDataDir();
    db = openDatabase(databasePath(dir));
  });
  afterEach(() => {
    db.close();
    rmSync(dir, { recursive: true, force: true });
  });
  return () => db;
}

/** Every migration's SQL, up to and including `last`. */
function migrationsTo(last: number): MigrationSources {
  const files = listMigrationsFrom(readdirSync(MIGRATIONS_DIR)).filter((m) => m.id <= last);
  return Object.fromEntries(files.map(({ file }) => [file, readFileSync(join(MIGRATIONS_DIR, file), "utf8")]));
}

/**
 * A database as migration `id` finds a household's: built by the ones before
 * it, for the test to fill. `upgrade` then runs it, and no later one, since
 * those reshape what it wrote.
 */
export function databaseBefore(id: number): { db: Database; upgrade: (last?: number) => void } {
  const db = new Database(":memory:");
  migrate(db, { sources: migrationsTo(id - 1) });
  return { db, upgrade: (last = id) => void migrate(db, { sources: migrationsTo(last) }) };
}
