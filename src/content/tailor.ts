// What the app shows you of the built-in content: the items your answers fit
// and your extras turn on, and the tasks of those items your answers fit, timed. Pure, so the
// app's hooks and the server (src/api/mcp/) tailor alike.

import type { Facts } from "../app/features/settings/model/facts";
import { applies } from "../app/features/settings/model/facts";
import type { ISODate } from "../lib/dates";
import { inExtras } from "../lib/extras";
import { timeTask } from "../lib/facts";
import { buildChecklist, type OwnTaskRow } from "../lib/planner/checklist";
import { builtInItems, builtInTasks } from "./index";
import type { Item, Task } from "./schema";

/** The items for you: only those your facts fit, and in an extra only once that's on. */
export function tailorItems(facts: Facts, on: ReadonlySet<string>): Item[] {
  return builtInItems.filter((i) => applies(i.when, facts) && inExtras(i.extra, on));
}

/**
 * Every task for you: those of the items shown (and of no item) whose own
 * `when` fits, each timed by its facts, then your own. What's on To do is
 * these, as you track them (src/lib/planner/tracking.ts).
 */
export function tailorTasks(items: readonly Item[], facts: Facts, dueDate: ISODate | null, ownTasks: readonly OwnTaskRow[]): Task[] {
  const shown = new Set(items.map((i) => i.id));
  return buildChecklist(
    builtInTasks.filter((t) => (t.itemId === null || shown.has(t.itemId)) && applies(t.when, facts)).map((t) => timeTask(t, facts, dueDate)),
    ownTasks,
    dueDate
  );
}
