// The server a worker's tests run against: the production build, served the
// way the image serves it, over a database of the spec file's own. So files
// run side by side, in any order, and none can lean on what another left.
//
// Where a file's database starts from is its `start` (./fixtures.ts):
//
//   empty       nobody's here: the first visit (first-evening.spec.ts alone)
//   household   as the first evening left it: Jason and Sam, at 28+0, the
//               questions skipped. Made by that spec, through the app itself
//   kept        that, with some of everything in the Journal (./kept.ts)
import { type ChildProcess, execFileSync, spawn } from "node:child_process";
import { cpSync, existsSync, mkdirSync, openSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { join } from "node:path";
import { ROOT, RUN_DIR } from "./playwright.config";

export type Start = "empty" | "household" | "kept";

/** The database the first evening leaves, for every other file to copy. */
const HOUSEHOLD = join(RUN_DIR, "household");

/** A port nothing is using. */
function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.on("error", reject);
    probe.listen(0, () => {
      const address = probe.address();
      probe.close(() => (address && typeof address === "object" ? resolve(address.port) : reject(new Error("No port"))));
    });
  });
}

/** One worker's server: started again, over another database, as the worker comes to another file. */
export class Server {
  /** The file it's serving, and where. */
  file = "";
  url = "";
  private dir = "";
  private running: ChildProcess | undefined;

  /**
   * Serve `file`'s own database. Its folder lasts the run: a failed test ends
   * its worker, and the one that takes over the file carries on with what's
   * there, as does whoever opens it afterwards to see what went wrong.
   */
  async serve(file: string, start: Start): Promise<void> {
    if (this.file === file) return;
    await this.stop();
    this.dir = join(RUN_DIR, file);
    if (!existsSync(this.dir)) {
      if (start === "empty") mkdirSync(this.dir, { recursive: true });
      else cpSync(HOUSEHOLD, this.dir, { recursive: true });
      // Under Bun, as it writes with the app's own repositories; Playwright runs under Node.
      if (start === "kept") execFileSync("bun", ["--no-env-file", "e2e/kept.ts", this.dir], { cwd: ROOT, stdio: "inherit" });
    }
    const port = await freePort();
    const log = openSync(join(this.dir, "server.log"), "a");
    // --no-env-file: Bun would otherwise load the developer's .env into the server under test.
    this.running = spawn("bun", ["--no-env-file", "run", ".output/server/index.mjs"], {
      cwd: ROOT,
      env: { ...process.env, PORT: String(port), DATA_DIR: this.dir },
      stdio: ["ignore", log, log],
    });
    this.url = `http://localhost:${port}`;
    await this.answering();
    this.file = file;
  }

  private async answering(): Promise<void> {
    const until = Date.now() + 30_000;
    while (Date.now() < until) {
      if (this.running?.exitCode !== null) break;
      if (
        await fetch(`${this.url}/api/health`).then(
          (r) => r.ok,
          () => false
        )
      )
        return;
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    throw new Error(`The server didn't start: see ${join(this.dir, "server.log")}`);
  }

  async stop(): Promise<void> {
    const server = this.running;
    this.running = undefined;
    this.file = "";
    if (!server || server.exitCode !== null) return;
    const gone = new Promise((resolve) => server.once("exit", resolve));
    server.kill();
    await gone;
  }

  /** Keep this database as the household every other file starts from. The server stops first, so the files on disk are all of it. */
  async keepAsHousehold(): Promise<void> {
    await this.stop();
    rmSync(HOUSEHOLD, { recursive: true, force: true });
    cpSync(this.dir, HOUSEHOLD, { recursive: true });
  }
}
