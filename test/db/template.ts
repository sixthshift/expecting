// The node project's global setup (vite.config.ts): one database, migrated
// once a run, for every test to start from a copy of (./helpers.ts). Running
// every migration again for each test was most of the suite's time.
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { TestProject } from "vitest/node";
import { databasePath, openDatabase } from "../../src/db/connection/open";
import { migrate } from "../../src/db/migrations/migrate";

declare module "vitest" {
  interface ProvidedContext {
    /** The migrated, empty database's file. */
    migrated: string;
  }
}

export default function setup(project: TestProject) {
  const dir = mkdtempSync(join(tmpdir(), "expecting-migrated-"));
  const path = databasePath(dir);
  const db = openDatabase(path);
  migrate(db);
  // All of it into the one file: a copy takes no -wal with it.
  db.exec("PRAGMA wal_checkpoint(TRUNCATE)");
  db.close();
  project.provide("migrated", path);
  return () => rmSync(dir, { recursive: true, force: true });
}
