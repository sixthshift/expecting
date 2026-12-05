-- A task of your own is due on a day you choose, not a week: its week is
-- worked out from the day and the due date when it's read, as today's is,
-- so a booking on the 12th stays on the 12th if the due date moves.
-- A task kept by its week is due by that week's last day; with no due date
-- to count from, the day it was added.

CREATE TABLE `own_task_new` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`due_on` text NOT NULL,
	`created_at` text NOT NULL
);

INSERT INTO `own_task_new` (`id`, `title`, `due_on`, `created_at`)
SELECT
	t.`id`,
	t.`title`,
	COALESCE(
		date((SELECT s.`due_date` FROM `settings` s WHERE s.`id` = 1), printf('%+d days', t.`week` * 7 - 274)),
		date(t.`created_at`),
		date('now')
	),
	t.`created_at`
FROM `own_task` t;

DROP TABLE `own_task`;
ALTER TABLE `own_task_new` RENAME TO `own_task`;
