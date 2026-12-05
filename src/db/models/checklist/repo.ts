import { asc, eq } from "drizzle-orm";
import type { ISODate } from "../../../lib/dates";
import type { OwnTaskRow } from "../../../lib/planner/checklist";
import type { Skips, Tracking } from "../../../lib/planner/tracking";
import { Repo } from "../../connection/client";
import { itemTrack, ownTask, taskSkip, taskTick } from "./schema";

export class ChecklistRepo extends Repo {
  /** When each ticked task was ticked, by task id. */
  ticks(): Record<string, string> {
    const rows = this.db.select().from(taskTick).all();
    return Object.fromEntries(rows.map((r) => [r.taskId, r.tickedAt]));
  }

  /** Tick or untick. Ticking an already ticked task keeps its first time. */
  setTicked(taskId: string, ticked: boolean, now: Date = new Date()): void {
    if (ticked) {
      this.db.insert(taskTick).values({ taskId, tickedAt: now.toISOString() }).onConflictDoNothing().run();
    } else {
      this.db.delete(taskTick).where(eq(taskTick.taskId, taskId)).run();
    }
  }

  ownTasks(): OwnTaskRow[] {
    return this.db
      .select()
      .from(ownTask)
      .orderBy(asc(ownTask.createdAt))
      .all()
      .map((r) => ({ ...r, dueOn: r.dueOn as ISODate }));
  }

  hasOwnTask(id: string): boolean {
    return this.db.select({ id: ownTask.id }).from(ownTask).where(eq(ownTask.id, id)).get() !== undefined;
  }

  /** Add a task, by the id the phone gave it; one already here (the same save, sent twice) is left as it is. */
  addOwnTask(task: { id?: string; title: string; dueOn: ISODate }, now: Date = new Date()): OwnTaskRow {
    const row: OwnTaskRow = { ...task, id: task.id ?? crypto.randomUUID(), createdAt: now.toISOString() };
    this.db.insert(ownTask).values(row).onConflictDoNothing().run();
    return row;
  }

  /** Delete an own task and its tick. */
  deleteOwnTask(id: string): void {
    this.db.transaction((tx) => {
      tx.delete(taskTick).where(eq(taskTick.taskId, id)).run();
      tx.delete(ownTask).where(eq(ownTask.id, id)).run();
    });
  }

  /** Every decision about tracking an entry, by entry id: the latest stands. */
  tracking(): Tracking {
    const rows = this.db.select().from(itemTrack).all();
    return Object.fromEntries(rows.map((r) => [r.itemId, { tracked: r.tracked, by: r.changedBy, at: r.changedAt }]));
  }

  /** Track an entry's tasks, or stop: the latest decision stands, whoever made it. */
  setTracked(itemId: string, tracked: boolean, by: string | null, now: Date = new Date()): void {
    const row = { itemId, tracked, changedBy: by, changedAt: now.toISOString() };
    this.db
      .insert(itemTrack)
      .values(row)
      .onConflictDoUpdate({ target: itemTrack.itemId, set: { tracked: row.tracked, changedBy: row.changedBy, changedAt: row.changedAt } })
      .run();
  }

  /** Every task said not for us, by task id. */
  skips(): Skips {
    const rows = this.db.select().from(taskSkip).all();
    return Object.fromEntries(rows.map((r) => [r.taskId, { by: r.skippedBy, at: r.skippedAt }]));
  }

  /** Say a task isn't for us, or bring it back. Saying it again keeps who said it first. */
  setSkipped(taskId: string, skipped: boolean, by: string | null, now: Date = new Date()): void {
    if (skipped) this.db.insert(taskSkip).values({ taskId, skippedBy: by, skippedAt: now.toISOString() }).onConflictDoNothing().run();
    else this.db.delete(taskSkip).where(eq(taskSkip.taskId, taskId)).run();
  }
}
