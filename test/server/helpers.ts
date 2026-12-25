import { rmSync } from "node:fs";
import { afterAll, beforeAll, vi } from "vitest";
import { freshDataDir } from "../db/helpers";

/**
 * The server over a database of this file's own: DATA_DIR is a fresh one, and
 * the modules load again after it's set, since the app opens its database once
 * (src/server/core/db.ts). So import what's under test inside `beforeAll`,
 * after calling this, not at the top of the file.
 */
export function useServer(): void {
  let dir: string;
  beforeAll(() => {
    dir = freshDataDir();
    vi.stubEnv("DATA_DIR", dir);
    vi.resetModules();
  });
  afterAll(async () => {
    const { closeDb } = await import("../../src/server/core/db");
    closeDb();
    rmSync(dir, { recursive: true, force: true });
    vi.unstubAllEnvs();
  });
}

/** What a phone is, to the server: who it's logged in as. */
export type Phone = {
  person: { id: string; name: string };
  /** Run `call`, which calls server functions, as this phone's request made `at` that time. */
  run: <T>(call: () => Promise<T>, at?: string) => Promise<T>;
};

/**
 * The two of you, joined and logged in, each with a phone whose server
 * functions run as they do in production: through the app's own middleware
 * (src/start.ts: the gate, then the private rule), the function's validator,
 * its handler and the database. Only the HTTP between is left out. Call
 * inside `beforeAll`, after `useServer`.
 */
export async function twoPhones(): Promise<{ sam: Phone; alex: Phone }> {
  const { getDb } = await import("../../src/server/core/db");
  const { PeopleRepo } = await import("../../src/db/models/people/repo");
  const { SessionRepo } = await import("../../src/db/models/auth/repo");
  const { startInstance } = await import("../../src/start");
  const { createServerEntry } = await import("@tanstack/react-start/server");
  const { runWithStartContext } = await import("@tanstack/start-storage-context");
  const { MADE_AT_HEADER } = await import("../../src/lib/outbox");
  const startOptions = await startInstance.getOptions();

  const phone = (name: string, role: "carrying" | "partner"): Phone => {
    const person = new PeopleRepo(getDb()).add(name, role, "$argon2id$test");
    const cookie = `expecting_session=${new SessionRepo(getDb()).create(person.id)}`;
    return {
      person: { id: person.id, name },
      run: async (call, at = new Date().toISOString()) => {
        const request = new Request("http://expecting.lan/api/rpc/call", { method: "POST", headers: { cookie, [MADE_AT_HEADER]: at } });
        const getRouter = () => {
          throw new Error("A server function has no router");
        };
        const context = { getRouter, request, startOptions, contextAfterGlobalMiddlewares: {}, handlerType: "serverFn" as const };
        // The entry turns what's thrown into a response, so the call's own outcome is kept beside it.
        let outcome: Promise<Awaited<ReturnType<typeof call>>> | undefined;
        const entry = createServerEntry({
          fetch: async () => {
            outcome = runWithStartContext(context, call) as typeof outcome;
            await outcome?.catch(() => {});
            return new Response();
          },
        });
        await entry.fetch(request);
        return outcome!;
      },
    };
  };
  return { sam: phone("Sam", "carrying"), alex: phone("Alex", "partner") };
}
