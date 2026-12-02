import { sql } from "drizzle-orm";
import { check, index, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { person } from "../people/schema";

/** An MCP client that registered itself (OAuth dynamic registration): its name and where it may be sent back to. */
export const oauthClient = sqliteTable(
  "oauth_client",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    /** A JSON array of URLs, at least one. */
    redirectUris: text("redirect_uris").notNull(),
    createdAt: text("created_at").notNull(),
  },
  (t) => [check("oauth_client_redirect_uris", sql`json_valid(${t.redirectUris}) AND json_array_length(${t.redirectUris}) > 0`)]
);

/**
 * A client one of you let in, made when the code from /connect is swapped for
 * tokens, so one that never finishes connecting leaves nothing behind. One per
 * client and person: letting the same one in again replaces it. It lives as
 * long as its refresh token; what it saves is by that person.
 */
export const connection = sqliteTable(
  "connection",
  {
    id: text("id").primaryKey(),
    clientId: text("client_id")
      .notNull()
      .references(() => oauthClient.id, { onDelete: "cascade" }),
    personId: text("person_id")
      .notNull()
      .references(() => person.id, { onDelete: "cascade" }),
    createdAt: text("created_at").notNull(),
    lastUsedAt: text("last_used_at").notNull(),
  },
  (t) => [uniqueIndex("connection_client_person").on(t.clientId, t.personId)]
);

/**
 * A code handed back from /connect: who allowed which client, swapped once for
 * tokens. Only its SHA-256 is kept, with the PKCE challenge it must answer.
 * Once swapped it is spent, and names the connection it made, so a second
 * try (a stolen code) ends that connection (OAuth 2.1, 4.1.3).
 */
export const oauthCode = sqliteTable("oauth_code", {
  codeHash: text("code_hash").primaryKey(),
  clientId: text("client_id")
    .notNull()
    .references(() => oauthClient.id, { onDelete: "cascade" }),
  personId: text("person_id")
    .notNull()
    .references(() => person.id, { onDelete: "cascade" }),
  challenge: text("challenge").notNull(),
  redirectUri: text("redirect_uri").notNull(),
  expiresAt: text("expires_at").notNull(),
  spentAt: text("spent_at"),
  connectionId: text("connection_id").references(() => connection.id, { onDelete: "cascade" }),
});

/** An access or refresh token, as its SHA-256. A refresh token, once swapped, is spent, kept to tell a retry from a replay. */
export const oauthToken = sqliteTable(
  "oauth_token",
  {
    tokenHash: text("token_hash").primaryKey(),
    connectionId: text("connection_id")
      .notNull()
      .references(() => connection.id, { onDelete: "cascade" }),
    kind: text("kind", { enum: ["access", "refresh"] }).notNull(),
    expiresAt: text("expires_at").notNull(),
    spentAt: text("spent_at"),
  },
  (t) => [check("oauth_token_kind", sql`${t.kind} IN ('access', 'refresh')`), index("oauth_token_connection").on(t.connectionId)]
);
