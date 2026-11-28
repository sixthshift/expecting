import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { builtInItems, isBuiltInTaskId } from "../../content";
import { ChecklistRepo } from "../../db/models/checklist/repo";
import { save, stamped } from "../../lib/outbox";
import type { OwnTaskRow } from "../../lib/planner/checklist";
import type { Skips, Tracking } from "../../lib/planner/tracking";
import { WEEKS, type Week } from "../../lib/timeline";
import { getDb } from "../../server/core/db";
import { madeAt } from "../../server/core/madeAt";
import { personId } from "../../server/core/person";
import { queryHook } from "../queryHook";

/** The ticks, which entries are tracked, the tasks said not for us, and the tasks you added yourselves. */
const getChecklist = createServerFn({ method: "GET" }).handler(() => {
  const repo = new ChecklistRepo(getDb());
  return { ticks: repo.ticks(), tracking: repo.tracking(), skips: repo.skips(), ownTasks: repo.ownTasks() };
});

/** The entries with tasks: only these can be tracked. A private entry has none. */
const trackable = new Set(builtInItems.filter((i) => i.tasks.length > 0).map((i) => i.id));

const setTracked = createServerFn({ method: "POST" })
  .validator(z.object({ itemId: z.string().refine((id) => trackable.has(id), "not an entry with tasks"), tracked: z.boolean() }).strict())
  .handler(({ data }) => new ChecklistRepo(getDb()).setTracked(data.itemId, data.tracked, personId(), madeAt()));

const setSkipped = createServerFn({ method: "POST" })
  .validator(z.object({ taskId: z.string().refine(isBuiltInTaskId, "not a built-in task"), skipped: z.boolean() }).strict())
  .handler(({ data }) => new ChecklistRepo(getDb()).setSkipped(data.taskId, data.skipped, personId(), madeAt()));

const setTicked = createServerFn({ method: "POST" })
  .validator(z.object({ taskId: z.string().min(1).max(200), ticked: z.boolean() }).strict())
  .handler(({ data }) => {
    const repo = new ChecklistRepo(getDb());
    if (!isBuiltInTaskId(data.taskId) && !repo.hasOwnTask(data.taskId)) throw new Error(`No task ${data.taskId}`);
    repo.setTicked(data.taskId, data.ticked, madeAt());
  });

const ownTaskInput = z
  .object({ id: z.uuid(), title: z.string(), week: z.number().int().min(WEEKS.first).max(WEEKS.last) })
  .strict()
  .transform((t) => ({ ...t, title: t.title.trim() }))
  .refine((t) => t.title.length > 0 && t.title.length <= 200, "a title of 1–200 characters");

const addOwnTask = createServerFn({ method: "POST" })
  .validator(ownTaskInput)
  .handler(({ data }) => new ChecklistRepo(getDb()).addOwnTask(data, madeAt()));

const deleteOwnTask = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.uuid() }).strict())
  .handler(({ data }) => new ChecklistRepo(getDb()).deleteOwnTask(data.id));

/** The checklist: what's ticked, what's tracked, what's not for us, and the tasks you added yourselves. */
export type Checklist = Awaited<ReturnType<typeof getChecklist>>;
export const checklistQuery = queryOptions({ queryKey: ["checklist"], queryFn: () => getChecklist() });

/** The checklist's saves, through the outbox (src/app/model/outbox.ts): each shows at once, and is sent when it can be. */
export const checklistSaves = {
  setTicked: save({
    key: "setTicked",
    query: checklistQuery.queryKey,
    send: (data: { taskId: string; ticked: boolean }, made) => setTicked({ data, headers: stamped(made) }),
    apply: (c: Checklist, { taskId, ticked }, made) => {
      if (ticked) return taskId in c.ticks ? c : { ...c, ticks: { ...c.ticks, [taskId]: made.at } };
      const { [taskId]: _, ...ticks } = c.ticks;
      return { ...c, ticks };
    },
  }),
  addOwnTask: save({
    key: "addOwnTask",
    query: checklistQuery.queryKey,
    send: (data: { id: string; title: string; week: Week }, made) => addOwnTask({ data, headers: stamped(made) }),
    apply: (c: Checklist, { id, title, week }, made) => {
      if (c.ownTasks.some((t) => t.id === id)) return c;
      const task: OwnTaskRow = { id, title: title.trim(), week, createdAt: made.at };
      return { ...c, ownTasks: [...c.ownTasks, task] };
    },
  }),
  deleteOwnTask: save({
    key: "deleteOwnTask",
    query: checklistQuery.queryKey,
    send: (data: { id: string }, made) => deleteOwnTask({ data, headers: stamped(made) }),
    apply: (c: Checklist, { id }) => {
      const { [id]: _, ...ticks } = c.ticks;
      return { ...c, ticks, ownTasks: c.ownTasks.filter((t) => t.id !== id) };
    },
  }),
  /** Track an entry's tasks on To do, or stop. */
  setTracked: save({
    key: "setTracked",
    query: checklistQuery.queryKey,
    send: (data: { itemId: string; tracked: boolean }, made) => setTracked({ data, headers: stamped(made) }),
    apply: (c: Checklist, { itemId, tracked }, made): Checklist => {
      const was = c.tracking[itemId];
      if (was?.tracked === tracked && was.at === made.at) return c;
      const tracking: Tracking = { ...c.tracking, [itemId]: { tracked, by: made.by, at: made.at } };
      return { ...c, tracking };
    },
  }),
  /** Say a task of a tracked entry isn't for us, or bring it back. */
  setSkipped: save({
    key: "setSkipped",
    query: checklistQuery.queryKey,
    send: (data: { taskId: string; skipped: boolean }, made) => setSkipped({ data, headers: stamped(made) }),
    apply: (c: Checklist, { taskId, skipped }, made): Checklist => {
      if (skipped) return taskId in c.skips ? c : { ...c, skips: { ...c.skips, [taskId]: { by: made.by, at: made.at } } };
      const { [taskId]: _, ...skips }: Skips = c.skips;
      return { ...c, skips };
    },
  }),
};

export const useChecklistQuery = queryHook(checklistQuery);
