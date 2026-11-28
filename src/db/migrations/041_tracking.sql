-- To do as you track it (docs/product/planner.md, To do): which entries' tasks
-- are on it, as one of you last said (no row is the entry's own start: a core
-- entry's or an extra's on, any other's off), and the tasks said not for us.
-- Ids are content's, with no foreign key, like `task_tick`.

CREATE TABLE `item_track` (
	`item_id` text PRIMARY KEY NOT NULL,
	`tracked` integer NOT NULL,
	`changed_by` text REFERENCES `person`(`id`) ON DELETE SET NULL,
	`changed_at` text NOT NULL
);
CREATE TABLE `task_skip` (
	`task_id` text PRIMARY KEY NOT NULL,
	`skipped_by` text REFERENCES `person`(`id`) ON DELETE SET NULL,
	`skipped_at` text NOT NULL
);
