import { and, asc, eq, gt, inArray, isNotNull, isNull, lt, notInArray, or } from "drizzle-orm";
import { Repo } from "../../connection/client";
import { person } from "../people/schema";
import { connection, oauthClient, oauthCode, oauthToken } from "./schema";

const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;
/** A code is swapped as soon as the browser is back at the client: a few minutes is ample (OAuth 2.1 allows ten). */
export const CODE_MS = 5 * MINUTE_MS;
/** An access token lives a day; the client refreshes it. */
export const ACCESS_MS = DAY_MS;
/** A refresh token lives as long as a session, from its last use: it is replaced each time. */
export const REFRESH_MS = 400 * DAY_MS;
/**
 * A refresh token used again this soon after it was swapped is a client that
 * lost the answer (it crashed, the network dropped) and is let through; any
 * later and it is a replay, and the connection ends.
 */
export const REFRESH_GRACE_MS = 2 * MINUTE_MS;
/** How long a spent refresh token is kept, to know a replay when it comes. */
const SPENT_KEPT_MS = 30 * DAY_MS;
/** last_used_at is written at most this often. */
const TOUCH_MS = DAY_MS;
/** A client nobody connected is forgotten after this: registering is open to anyone. */
const UNUSED_CLIENT_MS = DAY_MS;

export type Client = { id: string; name: string; redirectUris: string[] };
/** A connection as Settings lists it. */
export type Connection = { id: string; clientName: string; personId: string; personName: string; createdAt: string; lastUsedAt: string };
/** Who a token speaks for. */
export type Grant = { connectionId: string; personId: string };
export type Tokens = { accessToken: string; refreshToken: string; expiresIn: number };

function hash(secret: string): string {
  return new Bun.CryptoHasher("sha256").update(secret).digest("hex");
}

function secret(): string {
  return Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("base64url");
}

function after(now: Date, ms: number): string {
  return new Date(now.getTime() + ms).toISOString();
}

/** The same redirect addresses, in any order. */
function sameUris(a: string[], b: string[]): boolean {
  const sorted = [...b].sort();
  return a.length === b.length && [...a].sort().every((uri, i) => uri === sorted[i]);
}

export class ConnectionsRepo extends Repo {
  register(name: string, redirectUris: string[], now: Date = new Date()): Client {
    const client = { id: crypto.randomUUID(), name, redirectUris };
    this.db
      .insert(oauthClient)
      .values({ ...client, redirectUris: JSON.stringify(redirectUris), createdAt: now.toISOString() })
      .run();
    return client;
  }

  client(id: string): Client | null {
    const row = this.db.select().from(oauthClient).where(eq(oauthClient.id, id)).get();
    return row ? { id: row.id, name: row.name, redirectUris: JSON.parse(row.redirectUris) as string[] } : null;
  }

  /** How many registered clients nobody has connected yet: registering is open, so this is capped. */
  unconnectedClients(): number {
    return this.db
      .select({ id: oauthClient.id })
      .from(oauthClient)
      .leftJoin(connection, eq(connection.clientId, oauthClient.id))
      .where(isNull(connection.id))
      .all().length;
  }

  /** `personId` lets `clientId` in: the code to send back, to be swapped with the verifier of `challenge`. Nothing is connected until it is. */
  allow(clientId: string, personId: string, challenge: string, redirectUri: string, now: Date = new Date()): string {
    const code = secret();
    this.db
      .insert(oauthCode)
      .values({ codeHash: hash(code), clientId, personId, challenge, redirectUri, expiresAt: after(now, CODE_MS) })
      .run();
    return code;
  }

  /**
   * Swap a code for tokens, once, making the connection (and replacing the
   * same client's, let in by the same person before). Null when it is
   * unknown, expired, not this client's, came back to a different address, or
   * `verified` says the verifier doesn't answer its challenge. A code used a
   * second time was stolen or replayed: the connection it made ends.
   */
  redeem(code: string, clientId: string, redirectUri: string, verified: (challenge: string) => boolean, now: Date = new Date()): Tokens | null {
    const row = this.db
      .select()
      .from(oauthCode)
      .where(eq(oauthCode.codeHash, hash(code)))
      .get();
    if (!row) return null;
    if (row.spentAt !== null) {
      if (row.connectionId) this.disconnect(row.connectionId);
      return null;
    }
    const good = row.clientId === clientId && row.redirectUri === redirectUri && row.expiresAt > now.toISOString() && verified(row.challenge);
    return this.db.transaction((tx) => {
      tx.update(oauthCode).set({ spentAt: now.toISOString() }).where(eq(oauthCode.codeHash, row.codeHash)).run();
      if (!good) return null;
      const replaced = this.sameConnections(row.clientId, row.personId);
      if (replaced.length > 0) tx.delete(connection).where(inArray(connection.id, replaced)).run();
      const id = crypto.randomUUID();
      const at = now.toISOString();
      tx.insert(connection).values({ id, clientId: row.clientId, personId: row.personId, createdAt: at, lastUsedAt: at }).run();
      tx.update(oauthCode).set({ connectionId: id }).where(eq(oauthCode.codeHash, row.codeHash)).run();
      return this.issue(id, now);
    });
  }

  /**
   * Swap a refresh token for new ones; it is spent, and the connection's
   * older access token goes. Null when it is unknown, expired, or not this
   * client's. A spent one used again within the grace is a retry, and gets
   * new tokens; later, a replay, and the connection ends.
   */
  refresh(token: string, clientId: string, now: Date = new Date()): Tokens | null {
    const row = this.db
      .select({ token: oauthToken, clientId: connection.clientId })
      .from(oauthToken)
      .innerJoin(connection, eq(connection.id, oauthToken.connectionId))
      .where(and(eq(oauthToken.tokenHash, hash(token)), eq(oauthToken.kind, "refresh")))
      .get();
    if (!row || row.clientId !== clientId || row.token.expiresAt <= now.toISOString()) return null;
    const { spentAt, connectionId, tokenHash } = row.token;
    if (spentAt !== null && now.getTime() - Date.parse(spentAt) > REFRESH_GRACE_MS) {
      this.disconnect(connectionId);
      return null;
    }
    return this.db.transaction((tx) => {
      if (spentAt === null) tx.update(oauthToken).set({ spentAt: now.toISOString() }).where(eq(oauthToken.tokenHash, tokenHash)).run();
      return this.issue(connectionId, now);
    });
  }

  /** Who a live access token speaks for; null for any other. Keeps its connection's last use. */
  check(token: string, now: Date = new Date()): Grant | null {
    const row = this.db
      .select({ connectionId: connection.id, personId: connection.personId, lastUsedAt: connection.lastUsedAt })
      .from(oauthToken)
      .innerJoin(connection, eq(connection.id, oauthToken.connectionId))
      .where(and(eq(oauthToken.tokenHash, hash(token)), eq(oauthToken.kind, "access"), gt(oauthToken.expiresAt, now.toISOString())))
      .get();
    if (!row) return null;
    if (now.getTime() - Date.parse(row.lastUsedAt) > TOUCH_MS)
      this.db.update(connection).set({ lastUsedAt: now.toISOString() }).where(eq(connection.id, row.connectionId)).run();
    return { connectionId: row.connectionId, personId: row.personId };
  }

  /** Revocation (RFC 7009): an access token goes alone; a refresh token is the grant, so its whole connection goes. Unknown is no error. */
  revoke(token: string): void {
    const row = this.db
      .select()
      .from(oauthToken)
      .where(eq(oauthToken.tokenHash, hash(token)))
      .get();
    if (!row) return;
    if (row.kind === "refresh") this.disconnect(row.connectionId);
    else this.db.delete(oauthToken).where(eq(oauthToken.tokenHash, row.tokenHash)).run();
  }

  /** Every connection, oldest first. */
  list(): Connection[] {
    return this.db
      .select({
        id: connection.id,
        clientName: oauthClient.name,
        personId: connection.personId,
        personName: person.name,
        createdAt: connection.createdAt,
        lastUsedAt: connection.lastUsedAt,
      })
      .from(connection)
      .innerJoin(oauthClient, eq(oauthClient.id, connection.clientId))
      .innerJoin(person, eq(person.id, connection.personId))
      .orderBy(asc(connection.createdAt))
      .all();
  }

  /** Disconnect: the connection and its codes and tokens go. */
  disconnect(id: string): void {
    this.db.delete(connection).where(eq(connection.id, id)).run();
  }

  /**
   * Clear out what can no longer be used: expired codes and tokens, spent
   * refresh tokens past keeping, connections with no live refresh token (so
   * dead), and clients registered a day ago that nobody connected.
   */
  prune(now: Date = new Date()): void {
    const at = now.toISOString();
    this.db.transaction((tx) => {
      tx.delete(oauthCode).where(lt(oauthCode.expiresAt, at)).run();
      tx.delete(oauthToken)
        .where(or(lt(oauthToken.expiresAt, at), and(isNotNull(oauthToken.spentAt), lt(oauthToken.spentAt, after(now, -SPENT_KEPT_MS)))))
        .run();
      const live = tx
        .select({ id: oauthToken.connectionId })
        .from(oauthToken)
        .where(and(eq(oauthToken.kind, "refresh"), isNull(oauthToken.spentAt)));
      tx.delete(connection).where(notInArray(connection.id, live)).run();
      const pending = tx.select({ id: oauthCode.clientId }).from(oauthCode);
      const connected = tx.select({ id: connection.clientId }).from(connection);
      tx.delete(oauthClient)
        .where(and(lt(oauthClient.createdAt, after(now, -UNUSED_CLIENT_MS)), notInArray(oauthClient.id, connected), notInArray(oauthClient.id, pending)))
        .run();
    });
  }

  /** The connections `personId` made to this client, or to one registered again as the same (its name and redirect addresses). */
  private sameConnections(clientId: string, personId: string): string[] {
    const client = this.client(clientId);
    if (!client) return [];
    return this.db
      .select({ id: connection.id, clientId: connection.clientId, name: oauthClient.name, uris: oauthClient.redirectUris })
      .from(connection)
      .innerJoin(oauthClient, eq(oauthClient.id, connection.clientId))
      .where(eq(connection.personId, personId))
      .all()
      .filter((c) => c.clientId === clientId || (c.name === client.name && sameUris(JSON.parse(c.uris) as string[], client.redirectUris)))
      .map((c) => c.id);
  }

  private issue(connectionId: string, now: Date): Tokens {
    const accessToken = secret();
    const refreshToken = secret();
    this.db
      .delete(oauthToken)
      .where(and(eq(oauthToken.connectionId, connectionId), eq(oauthToken.kind, "access")))
      .run();
    this.db
      .insert(oauthToken)
      .values([
        { tokenHash: hash(accessToken), connectionId, kind: "access", expiresAt: after(now, ACCESS_MS) },
        { tokenHash: hash(refreshToken), connectionId, kind: "refresh", expiresAt: after(now, REFRESH_MS) },
      ])
      .run();
    this.db.update(connection).set({ lastUsedAt: now.toISOString() }).where(eq(connection.id, connectionId)).run();
    return { accessToken, refreshToken, expiresIn: ACCESS_MS / 1000 };
  }
}
