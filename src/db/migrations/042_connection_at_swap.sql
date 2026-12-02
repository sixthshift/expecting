-- A connection is made when its code is swapped for tokens, not when it is
-- allowed (docs/architecture.md, Claude (MCP)), so one that never finishes
-- leaves nothing behind; one per client and person, letting it in again
-- replacing it. Codes carry who allowed which client until then, and are
-- kept spent, as refresh tokens are, to tell a replay from a retry.

-- Codes live minutes: any outstanding is dropped, and the client connects again.
DROP TABLE `oauth_code`;
CREATE TABLE `oauth_code` (
	`code_hash` text PRIMARY KEY NOT NULL,
	`client_id` text NOT NULL REFERENCES `oauth_client`(`id`) ON DELETE CASCADE,
	`person_id` text NOT NULL REFERENCES `person`(`id`) ON DELETE CASCADE,
	`challenge` text NOT NULL,
	`redirect_uri` text NOT NULL,
	`expires_at` text NOT NULL,
	`spent_at` text,
	`connection_id` text REFERENCES `connection`(`id`) ON DELETE CASCADE
);

ALTER TABLE `oauth_token` ADD `spent_at` text;

-- Connections that never got a token, or whose tokens are all gone, are dead.
DELETE FROM `connection` WHERE `id` NOT IN (
	SELECT `connection_id` FROM `oauth_token` WHERE `kind` = 'refresh' AND `expires_at` > strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
);
-- Of the same client let in by the same person more than once, the last used stays.
DELETE FROM `connection` WHERE `id` NOT IN (
	SELECT `id` FROM (
		SELECT `id`, ROW_NUMBER() OVER (PARTITION BY `client_id`, `person_id` ORDER BY `last_used_at` DESC, `created_at` DESC) AS `n` FROM `connection`
	) WHERE `n` = 1
);
CREATE UNIQUE INDEX `connection_client_person` ON `connection` (`client_id`, `person_id`);
