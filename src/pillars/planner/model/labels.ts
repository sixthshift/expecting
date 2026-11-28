// The Planner's own words: what a bar on the chart says. How days and
// weeks are said is src/lib/labels.ts.

import type { Task } from "../../../content/schema";
import { weekInSentence } from "../../../lib/labels";
import type { Bar, BarState } from "../../../lib/planner/weeks";

const BAR_STATE: Record<BarState, string> = { open: "open now", ahead: "ahead", late: "past its best-by week", done: "done" };

/** A bar, read out: "Book the scan: opens week 18, best by week 20, closes week 22, open now". */
export function barLabel({ task, from, due, to, state }: Bar): string {
  return `${task.title}: opens ${weekInSentence(from)}, best by ${weekInSentence(due)}, closes ${weekInSentence(to)}, ${BAR_STATE[state]}`;
}

/** What a line's task says under it, until it's done: "by week 36". */
export function lineTaskWhen(task: Task): string {
  return `by ${weekInSentence(task.due)}`;
}
