// To do's views (docs/product/planner.md, To do): the same tasks, the ones you
// track, looked at three ways, with what you could add where it belongs.
// Pure, so each view is tested apart from the screen.
//
//   when       Behind, then week by week (only weeks with something in);
//              what slipped long ago is Missed earlier, folded
//   topic      a few groups for sitting down to one kind of admin
//   tracking   the entries on To do, a card each, and those you could add
//
// Each filtered by whose: everyone, yours alone, or the other one's. Within
// a group, what's due first is first. A task ticked during this visit is
// placed as if it weren't (`settled` leaves it out), so nothing jumps.

import type { Item, Task, Topic } from "../../content/schema";
import { otherRole, type Role } from "../people";
import { WEEKS, type Week } from "../timeline";
import { dueDay } from "./checklist";
import { isTracked, type Skips, type Trackable, type Tracking } from "./tracking";

export const TODO_VIEWS = ["when", "topic", "tracking"] as const;
export type ToDoView = (typeof TODO_VIEWS)[number];
export const VIEW_LABEL: Record<ToDoView, string> = { when: "When", topic: "Topic", tracking: "Tracking" };

/** Whose tasks are shown: everyone's, yours alone, or the other one's alone. */
export const WHOSE = ["everyone", "mine", "theirs"] as const;
export type Whose = (typeof WHOSE)[number];

/** Whether a task is shown, `whose` asked by the person in `role`. A task for you both is everyone's only. */
export function whoseFits(task: Task, whose: Whose, role: Role | null): boolean {
  if (whose === "everyone" || role === null) return true;
  return task.who === (whose === "mine" ? role : otherRole(role));
}

// ── When ────────────────────────────────────────────────────────────────

/** How long a slip stays Behind; older is Missed earlier. As To do now's. */
const SLIPPED_WEEKS = 4;
/** A deadline this close is said as one. */
const DEADLINE_WEEKS = 2;
/** Weeks further off than this are folded on a phone. */
const NEAR_WEEKS = 6;

/**
 * Where an open task goes in When, this week being `now`: the week it's
 * best done by (or its deadline, if that's sooner); past it lately is
 * Behind, long ago Missed earlier.
 */
export function whenGroup(task: Pick<Task, "due" | "deadline">, now: Week): "behind" | "earlier" | Week {
  const at = Math.min(task.due, task.deadline ?? task.due);
  if (at < now) return now - Math.max(task.due, task.deadline ?? 0) <= SLIPPED_WEEKS ? "behind" : "earlier";
  return at;
}

/** Whether a week is far off: a phone folds it. Null is Behind. */
export function whenFar(week: Week | null, now: Week): boolean {
  return week !== null && week - now > NEAR_WEEKS;
}

/** A group's name, this week being `now`; null is Behind: "This week", "Week 25". */
export function whenTitle(week: Week | null, now: Week): string {
  if (week === null) return "Behind";
  return week === now ? "This week" : `Week ${week}`;
}

/** A few words beside a group's name, where it needs them: "week 23" for this week, "next week". */
export function whenRange(week: Week | null, now: Week): string | null {
  if (week === now) return `week ${now}`;
  return week === now + 1 ? "next week" : null;
}

/** How To do stands: how many are left, done, and behind (none without a now). As To do's summary and the Planner's overview say it. */
export function standing(tasks: readonly Task[], ticks: Readonly<Record<string, string>>, now: Week | null): { left: number; done: number; behind: number } {
  const left = tasks.filter((t) => !ticks[t.id]);
  return {
    left: left.length,
    done: tasks.length - left.length,
    behind: now === null ? 0 : left.filter((t) => whenGroup(t, now) === "behind").length,
  };
}

/** When a task is, in a few words, and whether that's a warning: "was week 20", "deadline week 28", "weeks 30–34" (not open yet), "by week 32". */
export function whenWords(task: Task, now: Week | null): { text: string; tone: "late" | "deadline" | null } {
  const day = dueDay(task);
  if (day) return task.due < (now ?? task.due) ? { text: `was due ${day}`, tone: "late" } : { text: `by ${day}`, tone: null };
  if (now === null) return { text: `by week ${task.due}`, tone: null };
  if (task.deadline !== null && task.deadline < now) return { text: `deadline was week ${task.deadline}`, tone: "late" };
  if (task.due < now) {
    return task.deadline !== null ? { text: `deadline week ${task.deadline}`, tone: "deadline" } : { text: `was week ${task.due}`, tone: "late" };
  }
  if (task.deadline !== null && task.deadline - now <= DEADLINE_WEEKS) return { text: `deadline week ${task.deadline}`, tone: "deadline" };
  if (task.opens > now) return { text: `weeks ${task.opens}–${task.due}`, tone: null };
  return { text: task.due === now ? "this week" : `by week ${task.due}`, tone: null };
}

/** Earliest best-by first, then the earliest deadline, then as they came. */
const byDue = (a: Task, b: Task) => a.due - b.due || (a.deadline ?? 99) - (b.deadline ?? 99);

export type Group<K extends string> = { key: K; tasks: Task[]; offers: Trackable[] };

/** What's left of an entry you could add for these eyes: its tasks whose fits, still ahead. Null for none. */
function offerFor(entry: Trackable, whose: Whose, role: Role | null, now: Week | null): Trackable | null {
  const tasks = entry.tasks.filter((t) => whoseFits(t, whose, role) && (now === null || Math.max(t.due, t.deadline ?? 0) >= now));
  return tasks.length === 0 ? null : { ...entry, tasks, until: Math.min(...tasks.map((t) => t.due)) as Week };
}

/** A group of When: Behind (`week` null) or one week. */
export type WhenColumn = Group<string> & { week: Week | null };
export type ByWhen = { groups: WhenColumn[]; earlier: Task[]; done: Task[] };

/**
 * When: To do's open tasks in Behind and then week by week, each with what
 * you could add whose first task falls in it (none in Behind: nothing is
 * offered late). Only weeks with something in them. With no due date
 * there's no now: everything is in one, by its best-by week.
 */
export function byWhen(
  tasks: readonly Task[],
  settled: Readonly<Record<string, string>>,
  offers: readonly Trackable[],
  now: Week | null,
  whose: Whose,
  role: Role | null
): ByWhen {
  const shown = tasks.filter((t) => whoseFits(t, whose, role));
  const open = shown.filter((t) => !settled[t.id]).sort(byDue);
  const groups = new Map<string, WhenColumn>();
  const groupOf = (week: Week | null) => {
    const key = week === null ? "behind" : `week-${week}`;
    if (!groups.has(key)) groups.set(key, { key, week, tasks: [], offers: [] });
    return groups.get(key)!;
  };
  const place = (t: Pick<Task, "due" | "deadline">) => (now === null ? WEEKS.first : whenGroup(t, now));
  const earlier: Task[] = [];
  for (const t of open) {
    const g = place(t);
    if (g === "earlier") earlier.push(t);
    else groupOf(g === "behind" ? null : g).tasks.push(t);
  }
  for (const entry of offers) {
    const offer = offerFor(entry, whose, role, now);
    if (!offer) continue;
    const g = place({ due: offer.until!, deadline: null });
    if (g !== "behind" && g !== "earlier") groupOf(g).offers.push(offer);
  }
  return {
    groups: [...groups.values()].sort((a, b) => (a.week ?? 0) - (b.week ?? 0)),
    earlier,
    done: shown.filter((t) => settled[t.id]).sort((a, b) => b.due - a.due),
  };
}

// ── Topic ───────────────────────────────────────────────────────────────

/** The groups To do's topics fall into: one kind of admin at a time. Your own tasks have none: they're "Your own". */
export const TOPIC_GROUPS = {
  money: "Money & paperwork",
  care: "Care & appointments",
  ready: "Getting ready",
  celebrate: "Telling & celebrating",
  after: "After the birth",
} as const;
export type TopicGroup = keyof typeof TOPIC_GROUPS;

/** Each of the Library's topics, in its To do group. Every topic is here, so a new one must choose. */
export const TOPIC_GROUP: Record<Topic, TopicGroup> = {
  money: "money",
  work: "money",
  paperwork: "money",
  appointments: "care",
  tests: "care",
  care: "care",
  body: "care",
  food: "care",
  drink: "care",
  medicines: "care",
  activities: "care",
  labour: "care",
  birth: "care",
  "mental-health": "care",
  loss: "care",
  "special-circumstances": "care",
  baby: "ready",
  gear: "ready",
  feeding: "ready",
  partner: "ready",
  travel: "ready",
  celebrations: "celebrate",
  relationships: "celebrate",
  "after-the-birth": "after",
};

export type ByTopic = { groups: (Group<TopicGroup> & { behind: number; done: number })[]; own: Task[]; done: Task[] };

/**
 * Topic: To do's open tasks in the topic groups, each with how many are
 * behind and done, and what you could add in it; your own tasks apart.
 * Missed earlier stays in its group: here it's what's left of a kind of
 * admin, not what's late.
 */
export function byTopic(
  tasks: readonly Task[],
  items: readonly Item[],
  settled: Readonly<Record<string, string>>,
  offers: readonly Trackable[],
  now: Week | null,
  whose: Whose,
  role: Role | null
): ByTopic {
  const topicOf = new Map(items.map((i) => [i.id, TOPIC_GROUP[i.topic]]));
  const shown = tasks.filter((t) => whoseFits(t, whose, role));
  const groups = (Object.keys(TOPIC_GROUPS) as TopicGroup[]).map((key) => ({ key, tasks: [] as Task[], offers: [] as Trackable[], behind: 0, done: 0 }));
  const own: Task[] = [];
  for (const t of shown) {
    const key = t.itemId === null ? undefined : topicOf.get(t.itemId);
    const group = groups.find((g) => g.key === key);
    if (!group) {
      if (!settled[t.id]) own.push(t);
      continue;
    }
    if (settled[t.id]) group.done++;
    else {
      group.tasks.push(t);
      if (now !== null && t.due < now) group.behind++;
    }
  }
  for (const entry of offers) {
    const offer = offerFor(entry, whose, role, now);
    if (offer) groups.find((g) => g.key === TOPIC_GROUP[entry.item.topic])!.offers.push(offer);
  }
  for (const g of groups) g.tasks.sort(byDue);
  return {
    groups: groups.filter((g) => g.tasks.length > 0 || g.offers.length > 0),
    own: own.sort(byDue),
    done: shown.filter((t) => settled[t.id]).sort((a, b) => b.due - a.due),
  };
}

// ── Tracking ────────────────────────────────────────────────────────────

/** Why an entry's tasks are on To do: it's core, its extra is on, or one of you added it. */
export type OnBecause = "core" | "extra" | "added";

export type Card = {
  item: Item;
  because: OnBecause;
  /** Its tasks for these eyes, on To do: still to do first, by when, then done. */
  tasks: Task[];
  /** Its tasks said not for us. */
  skipped: Task[];
  /** The week its next open task is best done by; null once all are done. */
  next: Week | null;
};

export type ByTracking = { on: Card[]; offers: Trackable[]; stopped: Trackable[] };

/**
 * Tracking: the entries on To do, a card each, the one with the soonest
 * open task first and those all done last; then what you could add, and
 * what you took off. A card with nothing for these eyes isn't shown.
 */
export function byTracking(
  tasksForYou: readonly Task[],
  items: readonly Item[],
  tracking: Tracking,
  skips: Skips,
  ticks: Readonly<Record<string, string>>,
  toTrack: { now: readonly Trackable[]; later: readonly Trackable[]; stopped: readonly Trackable[] },
  now: Week | null,
  whose: Whose,
  role: Role | null
): ByTracking {
  const tasksOf = new Map<string, Task[]>();
  for (const t of tasksForYou) if (t.itemId !== null && t.origin === "built-in") tasksOf.set(t.itemId, [...(tasksOf.get(t.itemId) ?? []), t]);
  const on: Card[] = [];
  for (const item of items) {
    const all = (tasksOf.get(item.id) ?? []).filter((t) => whoseFits(t, whose, role));
    if (all.length === 0 || !isTracked(item, tracking)) continue;
    const skipped = all.filter((t) => skips[t.id]);
    const live = all.filter((t) => !skips[t.id]);
    const open = live.filter((t) => !ticks[t.id]).sort(byDue);
    on.push({
      item,
      because: item.core ? "core" : item.extra !== null ? "extra" : "added",
      tasks: [...open, ...live.filter((t) => ticks[t.id]).sort(byDue)],
      skipped,
      next: open[0]?.due ?? null,
    });
  }
  on.sort((a, b) => (a.next ?? 99) - (b.next ?? 99) || a.item.title.localeCompare(b.item.title));
  const fitted = (list: readonly Trackable[], keepPast: boolean) =>
    list
      .map((e) => (keepPast ? { ...e, tasks: e.tasks.filter((t) => whoseFits(t, whose, role)) } : offerFor(e, whose, role, now)))
      .filter((e): e is Trackable => e !== null && e.tasks.length > 0);
  return { on, offers: fitted([...toTrack.now, ...toTrack.later], false), stopped: fitted(toTrack.stopped, true) };
}
