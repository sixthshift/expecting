import { describe, expect, test } from "vitest";
import { CODE_MS, ConnectionsRepo, REFRESH_GRACE_MS, REFRESH_MS } from "../../src/db/models/connections/repo";
import { PeopleRepo } from "../../src/db/models/people/repo";
import { useTestDb } from "./helpers";

const db = useTestDb();
const now = new Date("2026-11-01T10:00:00Z");
const later = (ms: number) => new Date(now.getTime() + ms);
const yes = () => true;
const DAY = 86_400_000;
const CALLBACK = "https://claude.ai/api/mcp/auth_callback";

function setUp() {
  const repo = new ConnectionsRepo(db());
  const people = new PeopleRepo(db());
  const jason = people.list().find((p) => p.name === "Jason") ?? people.add("Jason", "partner", "$argon2id$test", now);
  const client = repo.register("Claude", [CALLBACK], now);
  const code = repo.allow(client.id, jason.id, "challenge", CALLBACK, now);
  return { repo, jason, client, code, redirect: CALLBACK };
}

function connected() {
  const s = setUp();
  const tokens = s.repo.redeem(s.code, s.client.id, s.redirect, yes, now)!;
  return { ...s, tokens };
}

describe("a code", () => {
  test("connects nothing until it is swapped, and then speaks for whoever allowed it", () => {
    const { repo, jason, client, code, redirect } = setUp();
    expect(repo.list()).toEqual([]);
    const tokens = repo.redeem(code, client.id, redirect, yes, now);
    expect(repo.check(tokens!.accessToken, now)?.personId).toBe(jason.id);
    expect(repo.list()).toMatchObject([{ clientName: "Claude", personName: "Jason" }]);
  });

  test("is refused for another client, another address, a wrong verifier, or once expired, is spent either way, and leaves no connection", () => {
    for (const attempt of [
      (s: ReturnType<typeof setUp>) => s.repo.redeem(s.code, "someone-else", s.redirect, yes, now),
      (s: ReturnType<typeof setUp>) => s.repo.redeem(s.code, s.client.id, "https://evil.example/cb", yes, now),
      (s: ReturnType<typeof setUp>) => s.repo.redeem(s.code, s.client.id, s.redirect, (c) => c === "other", now),
      (s: ReturnType<typeof setUp>) => s.repo.redeem(s.code, s.client.id, s.redirect, yes, later(CODE_MS + 1)),
    ]) {
      const s = setUp();
      expect(attempt(s)).toBeNull();
      expect(s.repo.redeem(s.code, s.client.id, s.redirect, yes, now)).toBeNull();
      expect(s.repo.list()).toEqual([]);
    }
  });

  test("used a second time, ends the connection it made", () => {
    const { repo, client, code, redirect, tokens } = connected();
    expect(repo.redeem(code, client.id, redirect, yes, now)).toBeNull();
    expect(repo.check(tokens.accessToken, now)).toBeNull();
    expect(repo.list()).toEqual([]);
  });
});

describe("letting the same client in again", () => {
  test("replaces the connection, and the old tokens stop", () => {
    const { repo, jason, client, tokens } = connected();
    const again = repo.redeem(repo.allow(client.id, jason.id, "c", CALLBACK, now), client.id, CALLBACK, yes, now)!;
    expect(repo.list()).toHaveLength(1);
    expect(repo.check(tokens.accessToken, now)).toBeNull();
    expect(repo.refresh(tokens.refreshToken, client.id, now)).toBeNull();
    expect(repo.check(again.accessToken, now)).not.toBeNull();
  });

  test("registered again, as the same name and addresses, still replaces it", () => {
    const { repo, jason, tokens } = connected();
    const same = repo.register("Claude", [CALLBACK], now);
    repo.redeem(repo.allow(same.id, jason.id, "c", CALLBACK, now), same.id, CALLBACK, yes, now);
    expect(repo.list()).toHaveLength(1);
    expect(repo.check(tokens.accessToken, now)).toBeNull();
  });

  test("by the other parent, is their own connection beside it", () => {
    const { repo, client } = connected();
    const sam = new PeopleRepo(db()).add("Sam", "carrying", "$argon2id$test", now);
    repo.redeem(repo.allow(client.id, sam.id, "c", CALLBACK, now), client.id, CALLBACK, yes, now);
    expect(repo.list().map((c) => c.personName)).toEqual(["Jason", "Sam"]);
  });
});

describe("tokens", () => {
  test("an access token lasts a day, and isn't a refresh token", () => {
    const { repo, tokens } = connected();
    expect(repo.check(tokens.accessToken, later(DAY + 1))).toBeNull();
    expect(repo.check(tokens.refreshToken, now)).toBeNull();
  });

  test("refreshing gives new ones and ends the old access token; only this client's, only while it lives", () => {
    const { repo, client, tokens } = connected();
    expect(repo.refresh(tokens.refreshToken, "someone-else", now)).toBeNull();
    const next = repo.refresh(tokens.refreshToken, client.id, later(DAY))!;
    expect(repo.check(tokens.accessToken, later(DAY))).toBeNull();
    expect(repo.check(next.accessToken, later(DAY))).not.toBeNull();
    expect(repo.refresh(next.refreshToken, client.id, later(DAY + REFRESH_MS + 1))).toBeNull();
  });

  test("a refresh token used again just after (the client lost the answer) is let through", () => {
    const { repo, client, tokens } = connected();
    repo.refresh(tokens.refreshToken, client.id, now);
    const retry = repo.refresh(tokens.refreshToken, client.id, later(REFRESH_GRACE_MS - 1));
    expect(retry).not.toBeNull();
    expect(repo.check(retry!.accessToken, later(REFRESH_GRACE_MS))).not.toBeNull();
  });

  test("a refresh token used again later is a replay: the connection ends", () => {
    const { repo, client, tokens } = connected();
    const next = repo.refresh(tokens.refreshToken, client.id, now)!;
    expect(repo.refresh(tokens.refreshToken, client.id, later(REFRESH_GRACE_MS + 1))).toBeNull();
    expect(repo.check(next.accessToken, later(REFRESH_GRACE_MS + 1))).toBeNull();
    expect(repo.list()).toEqual([]);
  });

  test("revoking an access token drops it alone; revoking a refresh token ends the connection", () => {
    const { repo, client, tokens } = connected();
    repo.revoke(tokens.accessToken);
    expect(repo.check(tokens.accessToken, now)).toBeNull();
    const again = repo.refresh(tokens.refreshToken, client.id, now)!;
    expect(repo.list()).toHaveLength(1);
    repo.revoke(again.refreshToken);
    expect(repo.check(again.accessToken, now)).toBeNull();
    expect(repo.list()).toEqual([]);
  });

  test("disconnecting drops them all and the connection", () => {
    const { repo, client, tokens } = connected();
    repo.disconnect(repo.list()[0]!.id);
    expect(repo.check(tokens.accessToken, now)).toBeNull();
    expect(repo.refresh(tokens.refreshToken, client.id, now)).toBeNull();
  });
});

describe("pruning", () => {
  test("forgets a client nobody connected after a day, and keeps one connected", () => {
    const { repo, client } = connected();
    const idle = repo.register("Someone", ["https://example.com/cb"], now);
    expect(repo.unconnectedClients()).toBe(1);
    repo.prune(later(DAY + 1));
    expect(repo.client(idle.id)).toBeNull();
    expect(repo.client(client.id)).not.toBeNull();
  });

  test("ends a connection whose refresh token has run out", () => {
    const { repo } = connected();
    repo.prune(later(REFRESH_MS - 1));
    expect(repo.list()).toHaveLength(1);
    repo.prune(later(REFRESH_MS + 1));
    expect(repo.list()).toEqual([]);
  });
});
