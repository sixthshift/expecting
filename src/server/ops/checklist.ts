// The to do: ticking, tracking an entry's tasks, saying one isn't for us, and
// tasks of your own (src/api/rpc/checklist.ts, src/api/mcp/tools/planner.ts).

import { z } from "zod";
import { builtInItems, isBuiltInTaskId } from "../../content";
import { ChecklistRepo } from "../../db/models/checklist/repo";
import { type ISODate, isISODate } from "../../lib/dates";
import type { OwnTaskRow } from "../../lib/planner/checklist";
import { isTracked } from "../../lib/planner/tracking";
import { type Act, Refused } from "./act";

/** The entries with tasks: only these can be tracked. A private entry has none. */
const trackable = new Set(builtInItems.filter((i) => !i.private && i.tasks.length > 0).map((i) => i.id));

export function isTrackable(itemId: string): boolean {
  return trackable.has(itemId);
}

/** Whether a task is there to tick: a built-in one, or one of yours. */
export function hasTask(act: Act, taskId: string): boolean {
  return isBuiltInTaskId(taskId) || new ChecklistRepo(act.db).hasOwnTask(taskId);
}

export function setTicked(act: Act, taskId: string, ticked: boolean): void {
  if (!hasTask(act, taskId)) throw new Refused(`No task ${taskId}.`);
  new ChecklistRepo(act.db).setTicked(taskId, ticked, act.at);
}

export function setTracked(act: Act, itemId: string, tracked: boolean): void {
  if (!isTrackable(itemId)) throw new Refused(`${itemId} isn't an entry with tasks.`);
  new ChecklistRepo(act.db).setTracked(itemId, tracked, act.personId, act.at);
}

/** Say a built-in task of a tracked entry isn't for us, or bring it back. */
export function setSkipped(act: Act, taskId: string, skipped: boolean): void {
  if (!isBuiltInTaskId(taskId)) throw new Refused(`${taskId} isn't one of Expecting's tasks: a task of your own is taken away instead.`);
  const repo = new ChecklistRepo(act.db);
  const item = builtInItems.find((i) => i.tasks.some((t) => t.id === taskId));
  if (skipped && item && !isTracked(item, repo.tracking())) throw new Refused(`${item.title} isn't tracked, so its tasks aren't on the to do.`);
  repo.setSkipped(taskId, skipped, act.personId, act.at);
}

export const ownTaskInput = z
  .object({
    id: z.uuid(),
    title: z.string(),
    dueOn: z
      .string()
      .refine(isISODate, "a date as YYYY-MM-DD")
      .transform((d) => d as ISODate),
  })
  .strict()
  .transform((t) => ({ ...t, title: t.title.trim() }))
  .refine((t) => t.title.length > 0 && t.title.length <= 200, "a title of 1–200 characters");

export function addOwnTask(act: Act, input: z.input<typeof ownTaskInput>): OwnTaskRow {
  return new ChecklistRepo(act.db).addOwnTask(ownTaskInput.parse(input), act.at);
}

/** Take a task of your own away; what it was, or null if it isn't one (a built-in task is only ticked or skipped). */
export function deleteOwnTask(act: Act, id: string): OwnTaskRow | null {
  const repo = new ChecklistRepo(act.db);
  const was = repo.ownTasks().find((t) => t.id === id) ?? null;
  if (was) repo.deleteOwnTask(id);
  return was;
}
