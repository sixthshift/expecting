// What you've chosen of the extras (src/app/features/settings/model/extras.data.ts): which are
// on, and which Home should offer. Pure, tested apart from the screen.

import { EXTRAS, type Extra } from "../app/features/settings/model/extras";
import { applies, type Facts } from "../app/features/settings/model/facts";
import { builtInItems } from "../content";
import type { Item, Line, Task } from "../content/schema";
import { inWeeks, weekInSentence } from "./labels";
import { listOf, SHOPPING } from "./planner/lists/builtIn";
import type { Week } from "./timeline";

/** One extra someone turned on or off. No choice is undecided. */
export type Choice = { id: string; on: boolean; changedBy: string | null; changedAt: string };

/** The extras turned on: an extra nobody has chosen is off. */
export function extrasOn(choices: readonly Choice[]): Set<string> {
  return new Set(choices.filter((c) => c.on && EXTRAS.some((e) => e.id === c.id)).map((c) => c.id));
}

/** Whether something belonging to `extra` (or to none) is shown. */
export function inExtras(extra: string | null, on: ReadonlySet<string>): boolean {
  return extra === null || on.has(extra);
}

/** The extras you're offered: those whose `when` your answers fit, and any already on. */
export function extrasFor(facts: Facts, on: ReadonlySet<string> = new Set()): Extra[] {
  return EXTRAS.filter((e) => on.has(e.id) || applies(e.when, facts));
}

/** The extra Home offers: the first it's offered that nobody has decided on, whose week has come. */
export function extraToOffer(choices: readonly Choice[], now: Week, facts: Facts = {}): Extra | undefined {
  const decided = new Set(choices.map((c) => c.id));
  return extrasFor(facts).find((e) => !decided.has(e.id) && now >= e.offer);
}

/**
 * What turning `extraId` on adds, for your answers: its entries (each a read in
 * the Library and on the Timeline), their to-dos, and the lines they put on
 * the shopping. Worked out from the items, so it says what the switch does.
 */
export type ExtraAdds = { reads: Item[]; tasks: Task[]; lines: Line[] };

export function extraAdds(extraId: string, facts: Facts): ExtraAdds {
  const reads = builtInItems.filter((i) => i.extra === extraId && !i.private && applies(i.when, facts));
  return {
    reads,
    tasks: reads.flatMap((i) => i.tasks.filter((t) => applies(t.when, facts))).sort((a, b) => a.due - b.due || a.opens - b.opens),
    lines: reads.flatMap((i) => i.lines.filter((l) => applies(l.when, facts))),
  };
}

/** Its line: what it adds or, once on, how its to-dos stand; and a note that's a warning when `late`. */
export type AddsLine = { text: string; note: string | null; late: boolean };

/**
 * The line an extra's switch carries. Off: "2 to-dos and 7 things to get"
 * (its reads only when it adds nothing else), with when the first opens or
 * how many would arrive already past due. On: "1 of 2 to-dos done", and how
 * many are past due. Null when it adds nothing. A to-do said not for us
 * isn't counted; with no week yet, nothing is timed.
 */
export function extraAddsLine(
  { reads, tasks, lines }: ExtraAdds,
  { on, now, ticks, skips }: { on: boolean; now: Week | null; ticks: Record<string, unknown>; skips: Record<string, unknown> }
): AddsLine | null {
  const live = tasks.filter((t) => !skips[t.id]);
  const open = live.filter((t) => !ticks[t.id]);
  const late = now === null ? 0 : open.filter((t) => t.due < now).length;
  if (on && live.length > 0) {
    return { text: `${live.length - open.length} of ${live.length} to-dos done`, note: late > 0 ? `${late} past due` : null, late: late > 0 };
  }
  const parts = [count(live.length, "to-do", "to-dos"), count(lines.length, "thing to get", "things to get")].filter((p): p is string => p !== null);
  if (parts.length === 0) {
    const r = count(reads.length, "read", "reads");
    return r === null ? null : { text: `Adds ${r}`, note: null, late: false };
  }
  const text = `Adds ${parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`}`;
  if (late > 0) return { text, note: `${late === live.length && late > 1 ? "all" : late} already past due`, late: true };
  const first = now === null || open.length === 0 ? null : Math.min(...open.map((t) => t.opens));
  return { text, note: first !== null && first > now! ? `the first ${inWeeks(first - now!)}` : null, late: false };
}

function count(n: number, one: string, many: string): string | null {
  if (n === 0) return null;
  return n === 1 ? `${/^[aeiou]/.test(one) ? "an" : "a"} ${one}` : `${n} ${many}`;
}

/**
 * When a to-do is, from this week: "by week 24, in 6 weeks", "weeks 16–24,
 * opens in 3 weeks", "deadline week 30, in 10 weeks", "was due week 16" (late),
 * "done". With no week yet, only its weeks.
 */
export function extraTaskWhen(task: Task, now: Week | null, done: boolean): { text: string; late: boolean } {
  if (done) return { text: "done", late: false };
  const at = (week: Week) => (now === null ? "" : `, ${inWeeks(week - now)}`);
  if (now !== null && task.due < now && (task.deadline === null || task.deadline < now)) {
    return { text: `was due ${weekInSentence(task.due)}`, late: true };
  }
  if (task.deadline !== null) return { text: `deadline ${weekInSentence(task.deadline)}${at(task.deadline)}`, late: false };
  if (now !== null && task.opens > now) return { text: `weeks ${task.opens}–${task.due}, opens ${inWeeks(task.opens - now)}`, late: false };
  if (now === null && task.opens < task.due) return { text: `weeks ${task.opens}–${task.due}`, late: false };
  return { text: `by ${weekInSentence(task.due)}${at(task.due)}`, late: false };
}

/** Where a line goes: its section on the shopping ("Freezer meals"), or the list for one on another ("The bag"). */
export function extraLineWhere(line: Line): string {
  const list = listOf(line.listId);
  const section = line.section === null ? undefined : (list?.sections as Record<string, string> | undefined)?.[line.section];
  return line.listId === SHOPPING && section ? section : (list?.title ?? line.listId);
}
