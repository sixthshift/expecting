-- The Planner's lists become one, the shopping (docs/product/planner.md): the
-- built-in list `baby` is `shopping`, the freezer meals a section of it, and
-- each list of your own a section of your own on it, keeping its id, so its
-- lines stay together and every mark stays where it was. Own lines on the bag
-- stay on the bag.

CREATE TABLE `own_section` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`by` text REFERENCES `person`(`id`) ON DELETE SET NULL,
	`created_at` text NOT NULL,
	CONSTRAINT "own_section_title" CHECK(length(trim("own_section"."title")) > 0)
);

INSERT INTO `own_section` (`id`, `title`, `by`, `created_at`)
SELECT `id`, `title`, `by`, `created_at` FROM `own_list`;

UPDATE `own_line` SET `section` = `list_id`, `list_id` = 'shopping'
WHERE `list_id` IN (SELECT `id` FROM `own_list`);

UPDATE `own_line` SET `list_id` = 'shopping', `section` = 'freezer' WHERE `list_id` = 'freezer-meals';

UPDATE `own_line` SET `list_id` = 'shopping' WHERE `list_id` = 'baby';

-- A line left on a list that's gone (none should be) joins the shopping, in no section.
UPDATE `own_line` SET `list_id` = 'shopping', `section` = NULL WHERE `list_id` NOT IN ('shopping', 'bag');

DROP TABLE `own_list`;
