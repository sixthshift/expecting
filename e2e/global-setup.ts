// Once per run, before any spec: the last run's databases go, and the app is
// built, for every worker's server to serve (./server.ts).
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { ROOT, RUN_DIR } from "./playwright.config";

export default function globalSetup() {
  rmSync(RUN_DIR, { recursive: true, force: true });
  mkdirSync(RUN_DIR, { recursive: true });
  // Said only if it fails: the error carries what the build wrote.
  execFileSync("bun", ["run", "build"], { cwd: ROOT, stdio: "pipe", maxBuffer: 64 * 1024 * 1024 });
}
