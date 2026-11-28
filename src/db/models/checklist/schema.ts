import { sql } from "drizzle-orm";
import { check, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { person } from "../people/schema";

/**
 * A ticked task. `task_id` is a built-in task's id from content/ or an own
 * task's UUID; there is no foreign key because built-in tasks are not rows.
 * Unticking deletes the row.
 */
export const taskTick = sqliteTable("task_tick", {
  taskId: text("task_id").primaryKey(),
  tickedAt: text("ticked_at").notNull(),
});

/** A standalone task we added ourselves. Due in a week of the pregnancy. */
export const ownTask = sqliteTable(
  "own_task",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    /** Pregnancy week, 1–42. */
    week: integer("week").notNull(),
    createdAt: text("created_at").notNull(),
  },
  (t) => [check("own_task_week", sql`${t.week} BETWEEN 1 AND 42`)]
);

/**
 * One of you tracking an entry's tasks on To do, or stopping (src/lib/planner/tracking.ts).
 * `item_id` is a built-in entry's id, with no foreign key as entries are files. No row is
 * the entry's own start: a core entry's or an extra's tracked, any other's not.
 */
export const itemTrack = sqliteTable("item_track", {
  itemId: text("item_id").primaryKey(),
  tracked: integer("tracked", { mode: "boolean" }).notNull(),
  changedBy: text("changed_by").references(() => person.id, { onDelete: "set null" }),
  changedAt: text("changed_at").notNull(),
});

/** A built-in task one of you said isn't for you: off To do, its entry still tracked. Bringing it back deletes the row. */
export const taskSkip = sqliteTable("task_skip", {
  taskId: text("task_id").primaryKey(),
  skippedBy: text("skipped_by").references(() => person.id, { onDelete: "set null" }),
  skippedAt: text("skipped_at").notNull(),
});
