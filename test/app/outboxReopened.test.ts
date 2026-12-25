// The outbox across closing the app (src/app/model/outbox.ts, outboxStore.ts):
// each opening is the modules loaded afresh over the same phone's storage.
import { MutationObserver, onlineManager, QueryClient } from "@tanstack/react-query";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { Waiting } from "../../src/app/model/outbox";

const toast = vi.hoisted(() => vi.fn());
const loggedOut = vi.hoisted(() => vi.fn());
vi.mock("@sixthshift/design-system/overlay", () => ({ toast }));
vi.mock("../../src/app/model/loggedOut", () => ({ loggedOut }));

// Every opening loads the modules again, which takes seconds on a busy machine.
vi.setConfig({ testTimeout: 60_000 });

type Sent = { id: string; text: string; appointmentId: string };
type Send = (w: Waiting<Sent>) => Promise<unknown>;

let storage: Map<string, string>;
let open: QueryClient[];
/** What reached the server, in order. */
let server: string[];

beforeEach(() => {
  storage = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => void storage.set(key, value),
    removeItem: (key: string) => void storage.delete(key),
  });
  open = [];
  server = [];
  toast.mockClear();
  loggedOut.mockClear();
});

afterEach(() => {
  for (const client of open) client.unmount();
  onlineManager.setOnline(true);
  vi.unstubAllGlobals();
});

const arrives: Send = async (w) => void server.push(w.input.text);
const waiting = () => (JSON.parse(storage.get("expecting-outbox") ?? "[]") as { input: Sent }[]).map((e) => e.input.text);

/** The app opened on this phone, sending with `send`: what was left waiting is back in its queue. */
async function opened(send: Send = arrives, me = "sam") {
  vi.resetModules();
  const { outboxCaches, queueSaves, restoreOutbox } = await import("../../src/app/model/outbox");
  const { questionsQuery } = await import("../../src/api/rpc/questions");
  const { peopleQuery } = await import("../../src/api/rpc/people");
  const { sendAgain } = await import("../../src/lib/errors");
  const client: QueryClient = new QueryClient({ ...outboxCaches(() => client), defaultOptions: { queries: { retry: false, networkMode: "offlineFirst" } } });
  queueSaves(client);
  client.setMutationDefaults(["addQuestion"], { mutationFn: send as never, scope: { id: "outbox" }, networkMode: "online", retry: sendAgain, retryDelay: 1 });
  client.mount();
  open.push(client);
  client.setQueryData(peopleQuery.queryKey, { me: { id: me, name: me, role: "carrying" }, people: [], openRole: null } as never);
  await restoreOutbox(client);
  return {
    client,
    add: (n: number, text: string) =>
      void new MutationObserver<unknown, Error, Waiting<Sent>>(client, { mutationKey: ["addQuestion"] })
        .mutate({ id: `save-${n}`, made: { at: `2026-10-30T07:3${n}:00.000Z`, by: me }, input: { id: `q${n}`, text, appointmentId: "a1" } })
        .catch(() => {}),
    shown: async () => {
      await client.fetchQuery({ queryKey: questionsQuery.queryKey, queryFn: () => [], staleTime: 0 });
      return client.getQueryData<{ text: string }[]>(questionsQuery.queryKey)!.map((q) => q.text);
    },
    settled: () => vi.waitFor(() => expect(client.isMutating()).toBe(0)),
    close: () => {
      client.unmount();
      client.clear();
    },
  };
}

test("made offline and the app closed, saves are there when it opens, and go in the order made, before one made after", async () => {
  onlineManager.setOnline(false);
  const before = await opened();
  before.add(1, "First");
  before.add(2, "Second");
  before.close();
  expect(server).toEqual([]);

  // The first is slow to go, and the others still wait for it.
  const after = await opened(async (w) => {
    if (w.input.text === "First") await new Promise((resolve) => setTimeout(resolve, 30));
    return arrives(w);
  });
  expect(await after.shown()).toEqual(["First", "Second"]);
  after.add(3, "Third");
  onlineManager.setOnline(true);
  await after.settled();
  expect(server).toEqual(["First", "Second", "Third"]);
  expect(waiting()).toEqual([]);

  // Gone once sent: the next opening sends nothing again.
  const later = await opened();
  await later.settled();
  expect(server).toHaveLength(3);
});

test("closed while a save is on its way, it's sent again: the phone can't know it arrived", async () => {
  const before = await opened(async (w) => {
    server.push(w.input.text);
    await new Promise(() => {});
  });
  before.add(1, "First");
  await vi.waitFor(() => expect(server).toEqual(["First"]));
  before.close();
  expect(waiting()).toEqual(["First"]);

  const after = await opened();
  await after.settled();
  expect(server).toEqual(["First", "First"]);
  expect(waiting()).toEqual([]);
});

test("the session ended: the save is kept, to go once you're back in, and you're sent to log in", async () => {
  const before = await opened(async () => {
    throw new Response(null, { status: 401 });
  });
  before.add(1, "First");
  await before.settled();
  expect(loggedOut).toHaveBeenCalled();
  expect(toast).not.toHaveBeenCalled();
  expect(waiting()).toEqual(["First"]);
  before.close();

  const after = await opened();
  await after.settled();
  expect(server).toEqual(["First"]);
});

test("left waiting by one of you, a save isn't sent or shown as the other's: it waits until its own is back", async () => {
  onlineManager.setOnline(false);
  const jasons = await opened(arrives, "jason");
  jasons.add(1, "Jason's");
  jasons.close();

  const sams = await opened(arrives, "sam");
  expect(await sams.shown()).toEqual([]);
  sams.add(2, "Sam's");
  onlineManager.setOnline(true);
  await sams.settled();
  expect(server).toEqual(["Sam's"]);
  expect(waiting()).toEqual(["Jason's"]);
  sams.close();

  const back = await opened(arrives, "jason");
  await back.settled();
  expect(server).toEqual(["Sam's", "Jason's"]);
  expect(waiting()).toEqual([]);
});

test("a save this version no longer has is let go, and the rest still go", async () => {
  const entry = (n: number, key: string) => ({
    id: `save-${n}`,
    key,
    input: { id: `q${n}`, text: `${n}`, appointmentId: "a1" },
    made: { at: "x", by: null },
    seq: n,
  });
  storage.set("expecting-outbox", JSON.stringify([entry(2, "addQuestion"), entry(1, "aSaveThatWent")]));
  const { settled } = await opened();
  await settled();
  expect(server).toEqual(["2"]);
  expect(waiting()).toEqual([]);
});

test("nonsense in the phone's storage doesn't stop the app opening", async () => {
  storage.set("expecting-outbox", "{not json");
  const { add, settled } = await opened();
  add(1, "First");
  await settled();
  expect(server).toEqual(["First"]);
});
