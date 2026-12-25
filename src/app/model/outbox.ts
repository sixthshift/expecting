// The outbox: every save (src/lib/outbox.ts; the list is ./saves.ts) goes
// through it, online or not, as a TanStack Query mutation.
//
//   made       it is written to this phone (./outboxStore.ts), at once, and
//              shows (its `apply` on the query it changes), before it is sent
//   waiting    one at a time, in the order made (one scope); with no
//              connection it pauses, and goes when there is one; with one that
//              goes nowhere it tries again, a little later each time
//   fetched    while it waits, it is applied over every answer fetched for its
//              query: the service worker's kept answer is from before it
//   reopened   saves left waiting when the app closed are put back in the
//              queue (restoreOutbox, before the app's first queries), shown
//              again, and sent; but not one the other of you made on this
//              phone: that waits, unseen, until they're logged in here again
//   sent       taken off this phone; once nothing waits, every query refetches
//   landed     remembered a while: an answer from before it, kept by the
//              service worker (./kept.ts) or slow to come from the server, has
//              it applied over it again
//   refused    taken off this phone, and put back on screen by a refetch, with
//              a toast; a 401 keeps it, to go once whoever made it is
//              logged in again
//
// There is no "offline" on screen: a save shows as made, and gets there.

import { toast } from "@sixthshift/design-system/overlay";
import { hashKey, hydrate, MutationCache, onlineManager, QueryCache, type QueryClient, type QueryKey } from "@tanstack/react-query";
import { peopleQuery } from "../../api/rpc/people";
import { isLoggedOut, sendAgain, sendAgainIn } from "../../lib/errors";
import type { Made } from "../../lib/outbox";
import { keptSince } from "./kept";
import { loggedOut } from "./loggedOut";
import { type Entry, forget, keep, land, landedEntries, nextSeq, waitingEntries } from "./outboxStore";
import { type AnySave, SAVES } from "./saves";

/** One queue: saves go in the order made, so an untick never arrives before its tick. */
const SCOPE = { id: "outbox" };

/** A save as its mutation carries it. */
export type Waiting<Input = unknown> = { id: string; made: Made; input: Input };

const byKey = new Map(SAVES.map((save) => [save.key, save]));

function saveOf(mutation: { options: { mutationKey?: QueryKey } }): AnySave | undefined {
  const key = mutation.options.mutationKey?.[0];
  return typeof key === "string" ? byKey.get(key) : undefined;
}

/** Saves not yet sent, oldest first, but for `except`. */
function waiting(client: QueryClient, except?: object): { save: AnySave; waiting: Waiting }[] {
  return client
    .getMutationCache()
    .getAll()
    .filter((m) => m !== except && m.state.status === "pending")
    .flatMap((m) => {
      const save = saveOf(m);
      return save ? [{ save, waiting: m.state.variables as Waiting }] : [];
    });
}

/**
 * `data`, as fetched for `queryKey`, with every save still waiting for it
 * applied over it; and before them, every one that landed after the answer was
 * asked for: `asked`, or when the service worker's copy was, if that's what it is.
 */
function replay(client: QueryClient, queryKey: QueryKey, data: unknown, asked: number | undefined): unknown {
  const hash = hashKey(queryKey);
  const since = keptSince(data) ?? asked;
  let next = data;
  if (since !== undefined)
    for (const e of landedEntries()) {
      const save = byKey.get(e.key);
      if (save && e.landedAt > since && hashKey(save.query) === hash) next = save.apply(next, e.input, e.made);
    }
  for (const { save, waiting: w } of waiting(client)) if (hashKey(save.query) === hash) next = save.apply(next, w.input, w.made);
  return next;
}

/** Put `save` on screen: on its query's data, if there is any yet; a fetch applies it when it comes. */
function show(client: QueryClient, save: AnySave, w: Waiting) {
  client.setQueryData(save.query, (data: unknown) => (data === undefined ? data : save.apply(data, w.input, w.made)));
}

/** The query client's two caches, with the outbox in them: `client` is the client they belong to. */
export function outboxCaches(client: () => QueryClient) {
  /** When each query last began to fetch. */
  const asked = new WeakMap<object, number>();
  const queryCache = new QueryCache({
    onSuccess: (data, query) => {
      const next = replay(client(), query.queryKey, data, asked.get(query));
      if (next !== data) client().setQueryData(query.queryKey, next);
    },
  });
  queryCache.subscribe((event) => {
    if (event.type === "updated" && event.action.type === "fetch") asked.set(event.query, Date.now());
  });
  return {
    queryCache,
    mutationCache: new MutationCache({
      // Run as the save is made, within the tap: kept before anything else can happen.
      onMutate: (variables, mutation) => {
        const save = saveOf(mutation);
        if (!save) return;
        const w = variables as Waiting;
        keep({ id: w.id, key: save.key, input: w.input, made: w.made, seq: nextSeq() });
        show(client(), save, w);
      },
      onSuccess: (_data, variables, _context, mutation) => {
        const save = saveOf(mutation);
        if (!save) return;
        const w = variables as Waiting;
        land({ id: w.id, key: save.key, input: w.input, made: w.made });
        forget(w.id);
        if (waiting(client(), mutation).length === 0) void client().invalidateQueries();
      },
      onError: (error, variables, _context, mutation) => {
        if (!saveOf(mutation)) return;
        // Kept on the phone: sent once logged in again.
        if (isLoggedOut(error)) return loggedOut();
        forget((variables as Waiting).id);
        toast({ intent: "danger", title: "That didn't save", children: "Expecting couldn't save a change, so it's back as it was." });
        void client().invalidateQueries();
      },
    }),
  };
}

/** Each save's mutation: sent by its server function, one at a time, through any number of dropped connections. */
export function queueSaves(client: QueryClient): void {
  for (const save of SAVES) {
    client.setMutationDefaults([save.key], {
      mutationFn: (w: Waiting) => save.send(w.input, w.made),
      scope: SCOPE,
      // Waits, paused, while the phone says it's offline.
      networkMode: "online",
      retry: sendAgain,
      retryDelay: sendAgainIn,
    });
  }
  // Query only hears the phone go offline or come back: one opened offline would otherwise start out "online".
  if (typeof navigator !== "undefined" && typeof navigator.onLine === "boolean") onlineManager.setOnline(navigator.onLine);
}

let restoring: Promise<void> | undefined;

/** Saves left waiting when the app last closed: back in the queue, on screen, and on their way. Once a page; awaited before the app's queries. */
export function restoreOutbox(client: QueryClient): Promise<void> {
  restoring ??= restore(client).catch((error: unknown) => {
    // Nobody to ask who's logged in: the next page asks again.
    restoring = undefined;
    throw error;
  });
  return restoring;
}

async function restore(client: QueryClient) {
  if (waitingEntries().length === 0) return;
  // The server keeps a save as whoever is logged in, so only theirs go: a note the other of you
  // left waiting here, their session ended, would be kept as yours, private words and all.
  const me = (await client.ensureQueryData(peopleQuery)).me?.id;
  const known = new Set(waiting(client).map((w) => w.waiting.id));
  const left: Entry[] = [];
  for (const entry of waitingEntries()) {
    if (known.has(entry.id)) continue;
    if (entry.made.by !== null && entry.made.by !== me) continue;
    // A save this build no longer has: nothing can send it.
    if (!byKey.has(entry.key)) forget(entry.id);
    else left.push(entry);
  }
  if (left.length === 0) return;
  hydrate(client, {
    queries: [],
    mutations: left.map((entry) => ({
      mutationKey: [entry.key],
      scope: SCOPE,
      state: {
        status: "pending",
        isPaused: true,
        variables: { id: entry.id, made: entry.made, input: entry.input } satisfies Waiting,
        context: undefined,
        data: undefined,
        error: null,
        failureCount: 0,
        failureReason: null,
        submittedAt: entry.seq,
      },
    })),
  });
  for (const { save, waiting: w } of waiting(client)) if (left.some((e) => e.id === w.id)) show(client, save, w);
  void client.resumePausedMutations();
}
