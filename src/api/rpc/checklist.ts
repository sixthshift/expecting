import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { ChecklistRepo } from "../../db/models/checklist/repo";
import type { ISODate } from "../../lib/dates";
import { save, stamped } from "../../lib/outbox";
import type { OwnTaskRow } from "../../lib/planner/checklist";
import type { Skips, Tracking } from "../../lib/planner/tracking";
import { acting } from "../../server/core/acting";
import { getDb } from "../../server/core/db";
import * as ops from "../../server/ops/checklist";
import { queryHook } from "../queryHook";

/** The ticks, which entries are tracked, the tasks said not for us, and the tasks you added yourselves. */
const getChecklist = createServerFn({ method: "GET" }).handler(() => {
  const repo = new ChecklistRepo(getDb());
  return { ticks: repo.ticks(), tracking: repo.tracking(), skips: repo.skips(), ownTasks: repo.ownTasks() };
});

const setTracked = createServerFn({ method: "POST" })
  .validator(z.object({ itemId: z.string().max(200), tracked: z.boolean() }).strict())
  .handler(({ data }) => ops.setTracked(acting(), data.itemId, data.tracked));

const setSkipped = createServerFn({ method: "POST" })
  .validator(z.object({ taskId: z.string().max(200), skipped: z.boolean() }).strict())
  .handler(({ data }) => ops.setSkipped(acting(), data.taskId, data.skipped));

const setTicked = createServerFn({ method: "POST" })
  .validator(z.object({ taskId: z.string().min(1).max(200), ticked: z.boolean() }).strict())
  .handler(({ data }) => ops.setTicked(acting(), data.taskId, data.ticked));

const addOwnTask = createServerFn({ method: "POST" })
  .validator(ops.ownTaskInput)
  .handler(({ data }) => ops.addOwnTask(acting(), data));

const deleteOwnTask = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.uuid() }).strict())
  .handler(({ data }) => {
    ops.deleteOwnTask(acting(), data.id);
  });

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
    send: (data: { id: string; title: string; dueOn: ISODate }, made) => addOwnTask({ data, headers: stamped(made) }),
    apply: (c: Checklist, { id, title, dueOn }, made) => {
      if (c.ownTasks.some((t) => t.id === id)) return c;
      const task: OwnTaskRow = { id, title: title.trim(), dueOn, createdAt: made.at };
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
