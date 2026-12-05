// The checklist: every built-in task plus our own, in timeline order.

import type { Task } from "../../content/schema";
import { formatDate, type ISODate } from "../dates";
import { positionOn, WEEKS } from "../timeline";

/** A task of our own, as stored: the day it's due by. */
export type OwnTaskRow = { id: string; title: string; dueOn: ISODate; createdAt: string };

/**
 * An own task can be done any time up to its day, has no hard deadline, and is
 * both of yours. Its week is the one its day falls in, by the due date (held to
 * 1–42); without one, week 1.
 */
function ownTaskToTask(row: OwnTaskRow, dueDate: ISODate | null): Task {
  return {
    id: row.id,
    title: row.title,
    opens: 1,
    due: dueDate ? positionOn(row.dueOn, dueDate).week : WEEKS.first,
    dueOn: row.dueOn,
    deadline: null,
    deadlineFrom: null,
    who: "together",
    when: {},
    keeps: null,
    itemId: null,
    origin: "own",
  };
}

/** Built-in and own tasks together, by due week; ties keep built-in order, then own tasks. */
export function buildChecklist(builtIn: readonly Task[], own: readonly OwnTaskRow[], dueDate: ISODate | null): Task[] {
  const all = [...builtIn, ...own.map((row) => ownTaskToTask(row, dueDate))];
  return all
    .map((task, i) => ({ task, i }))
    .sort((a, b) => a.task.due - b.task.due || a.i - b.i)
    .map(({ task }) => task);
}

/** The day a task of your own is due by, in a few words ("Fri 12 Feb"); null for one kept by its week. */
export function dueDay(task: Task): string | null {
  return task.dueOn ? formatDate(task.dueOn, { weekday: "short", day: "numeric", month: "short" }) : null;
}
