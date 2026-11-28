// What's on To do: the tasks of the entries you track, less any you've said
// aren't for you, and your own. Pure, so the rule is tested apart from the
// screen and the server (src/api/mcp/) reads To do as the app does.
//
//   the answers   which entries, and which of their tasks, are for you at all
//   tracking      which of those entries' tasks are on To do: a core entry's
//                 from the start, an extra's once the extra is on, any other's
//                 once one of you tracks it; and any of them stopped
//   not for us    one task of a tracked entry taken off, the rest kept
//
// A tick is only ever "done": stopping tracking or saying not for us keeps
// any tick, so tracking it again brings it back as it was.

import type { Item, Task } from "../../content/schema";
import type { Week } from "../timeline";

/** One of you tracking an entry, or stopping: the latest decision stands. No decision is the entry's own start. */
export type TrackChoice = { tracked: boolean; by: string | null; at: string };

/** A task one of you said isn't for you. */
export type Skip = { by: string | null; at: string };

/** Every decision about tracking, by entry id. */
export type Tracking = Record<string, TrackChoice>;

/** Every task said not for us, by task id. */
export type Skips = Record<string, Skip>;

/** Whether an entry's tasks start on To do, before anyone decides: a core entry's, or an extra's (on once the extra is). */
export function startsTracked(item: Pick<Item, "core" | "extra">): boolean {
  return item.core || item.extra !== null;
}

/** Whether an entry's tasks are on To do: as one of you last said, else as it starts. */
export function isTracked(item: Pick<Item, "id" | "core" | "extra">, tracking: Tracking): boolean {
  return tracking[item.id]?.tracked ?? startsTracked(item);
}

/**
 * To do's tasks, from every task for you (`tailorTasks`): those of the
 * entries tracked, less those said not for us, and your own (always on,
 * yours by making them).
 */
export function trackedTasks(tasks: readonly Task[], items: readonly Item[], tracking: Tracking, skips: Skips): Task[] {
  const byId = new Map(items.map((i) => [i.id, i]));
  return tasks.filter((t) => {
    if (t.origin === "own" || t.itemId === null) return true;
    const item = byId.get(t.itemId);
    return item !== undefined && isTracked(item, tracking) && !skips[t.id];
  });
}

/** An entry you could track: its tasks for you, and the week it next asks of you. */
export type Trackable = {
  item: Item;
  tasks: Task[];
  /** The earliest week one of its tasks is still open to: its best-by week, else its deadline. Null once every one has passed. */
  until: Week | null;
  /** The week its first task opens. */
  opens: Week;
  /** One of you stopped tracking it: who, and when. Null for one never tracked. */
  stopped: TrackChoice | null;
};

/** How many weeks ahead "worth tracking now" looks: an entry whose tasks open within them is offered. */
const SOON_WEEKS = 4;

export type ToTrack = {
  /** Worth tracking now: open now or within a few weeks, and not yet past. */
  now: Trackable[];
  /** Further off: the rest still ahead, by the week each opens. */
  later: Trackable[];
  /** Tracked once and stopped, with who stopped it. */
  stopped: Trackable[];
};

/**
 * What you could add to To do: the entries for you (`items`, tailored) with
 * tasks for you, not tracked. One stopped is listed apart, whatever its weeks;
 * one never tracked is worth tracking now while its tasks are open or about
 * to be, else later while any is still ahead, else not at all. With no due
 * date (`now` null) every one still to track is later.
 */
export function toTrack(tasks: readonly Task[], items: readonly Item[], tracking: Tracking, now: Week | null): ToTrack {
  const tasksOf = new Map<string, Task[]>();
  for (const t of tasks) if (t.itemId !== null && t.origin === "built-in") tasksOf.set(t.itemId, [...(tasksOf.get(t.itemId) ?? []), t]);
  const out: ToTrack = { now: [], later: [], stopped: [] };
  for (const item of items) {
    const its = tasksOf.get(item.id);
    if (!its || isTracked(item, tracking)) continue;
    const open = now === null ? its : its.filter((t) => Math.max(t.due, t.deadline ?? 0) >= now);
    const entry: Trackable = {
      item,
      tasks: its,
      until: open.length > 0 ? (Math.min(...open.map((t) => t.due)) as Week) : null,
      opens: Math.min(...its.map((t) => t.opens)) as Week,
      stopped: tracking[item.id] ?? null,
    };
    if (entry.stopped) out.stopped.push(entry);
    else if (now === null) out.later.push(entry);
    else if (open.length === 0) continue;
    else if (entry.opens <= now + SOON_WEEKS) out.now.push(entry);
    else out.later.push(entry);
  }
  const byWeek = (a: Trackable, b: Trackable) => a.opens - b.opens || (a.until ?? 99) - (b.until ?? 99) || a.item.title.localeCompare(b.item.title);
  out.now.sort((a, b) => (a.until ?? 99) - (b.until ?? 99) || a.item.title.localeCompare(b.item.title));
  out.later.sort(byWeek);
  out.stopped.sort((a, b) => b.stopped!.at.localeCompare(a.stopped!.at));
  return out;
}
