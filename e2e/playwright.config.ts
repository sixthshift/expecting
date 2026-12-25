// The e2e project: the production build, served the way the image serves it,
// driven by a real browser. vitest proves the parts; this proves they were
// assembled — a client bundle that throws as it loads passes every vitest file
// and fails here.
//
// The first evening runs first, through the app itself; the household it
// leaves is what every other spec file starts from, on a server and a
// database of its own (./server.ts). So files run side by side; the tests in
// one still run in order.
import { createHash } from "node:crypto";
import { statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { defineConfig, devices } from "@playwright/test";

export const ROOT = resolve(import.meta.dirname, "..");

// Several checkouts (the main one and git worktrees) may run e2e at once, so
// each has a folder of its own: a worktree's .git is a file, not a folder, and
// its folder is named from its path. In it, a folder per spec file, emptied as
// a run starts, so a failed run's databases are still there to open afterwards.
const WORKTREE = statSync(join(ROOT, ".git")).isFile();
export const RUN_DIR = join(tmpdir(), WORKTREE ? `expecting-e2e-${createHash("sha256").update(ROOT).digest("hex").slice(0, 8)}` : "expecting-e2e");

// The passwords the specs log in with: Jason's, chosen as
// Expecting is set up on the empty database, and Sam's, chosen as she joins by
// Jason's invite (both first-evening.spec.ts). Test-only secrets: they guard an empty
// temp database and nothing else.
export const PASSWORDS = { Jason: "e2e-password", Sam: "e2e-password-sam" } as const;

const PHONE = devices["Pixel 7"];

export default defineConfig({
  testDir: ".",
  fullyParallel: false,
  // A server and a browser each: as many as GitHub's runner has cores, and more is no faster here.
  workers: 4,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  // Side by side, a page can wait its turn for the processor: twice Playwright's own limits.
  timeout: 60_000,
  expect: { timeout: 10_000 },
  globalSetup: "./global-setup.ts",
  // "github" says each failure on the run's own page, where it's read without opening the log.
  reporter: process.env.CI ? [["list"], ["github"], ["html", { open: "never", outputFolder: "../playwright-report" }]] : "list",
  outputDir: "../test-results",
  use: {
    // Home's baby is drawn every frame, and with no graphics chip that took
    // seven cores: every other test waited on it. Still, it's drawn once.
    // this-week-baby.spec.ts asks for the motion back.
    contextOptions: { reducedMotion: "reduce" },
    // Every test is a new phone, and on each the service worker would fetch
    // the whole app again, over 900 files. The specs about it (offline, sharing
    // in) allow it.
    serviceWorkers: "block",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  // Adaptive: a phone's bottom tab bar and a desktop's side rail are different
  // layouts, so every page loads in both. The rest run on the phone.
  projects: [
    { name: "first evening", use: PHONE, testMatch: "first-evening.spec.ts" },
    { name: "mobile", use: PHONE, testIgnore: "first-evening.spec.ts", dependencies: ["first evening"] },
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
      testMatch: "smoke.spec.ts",
      dependencies: ["first evening"],
    },
  ],
});
