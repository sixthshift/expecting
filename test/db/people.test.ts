import { expect, test } from "vitest";
import { PeopleRepo } from "../../src/db/models/people/repo";
import { useTestDb } from "./helpers";

const db = useTestDb();

test("people join in order, names trimmed", () => {
  const repo = new PeopleRepo(db());
  const jason = repo.add("  Jason ", "partner", "$argon2id$test", new Date("2026-10-01T00:00:00Z"));
  repo.add("Sam", "carrying", "$argon2id$test", new Date("2026-10-02T00:00:00Z"));
  expect(repo.list().map((p) => p.name)).toEqual(["Jason", "Sam"]);
  expect(repo.get(jason.id)).toEqual({ id: jason.id, name: "Jason", role: "partner" });
  expect(repo.get(crypto.randomUUID())).toBeNull();
});

test("a person has a name and a known role", () => {
  expect(() => db().run("INSERT INTO person (id, name, role, created_at) VALUES ('a', '  ', 'partner', 'x')")).toThrow(/CHECK/);
  expect(() => db().run("INSERT INTO person (id, name, role, created_at) VALUES ('b', 'A', 'uncle', 'x')")).toThrow(/CHECK/);
});

test("two at most, one in each role: the database refuses a third, or a second in a role", () => {
  const repo = new PeopleRepo(db());
  expect(repo.openRole()).toBeNull();
  repo.add("Sam", "carrying", "$argon2id$test");
  expect(repo.openRole()).toBe("partner");
  expect(() => repo.add("Alex", "carrying", "$argon2id$test")).toThrow(/two people at most/);
  repo.add("Jason", "partner", "$argon2id$test");
  expect(repo.openRole()).toBeNull();
  expect(() => repo.add("Kim", "partner", "$argon2id$test")).toThrow(/two people at most/);
  expect(repo.list()).toHaveLength(2);
});

test("everyone joins with a password, kept as its hash, and can choose a new one", () => {
  const repo = new PeopleRepo(db());
  const sam = repo.add("Sam", "carrying", "$argon2id$sam");
  const jason = repo.add("Jason", "partner", "$argon2id$test");
  expect(repo.passwordHash(sam.id)).toBe("$argon2id$sam");
  expect(repo.passwordHash(jason.id)).toBe("$argon2id$test");
  repo.setPassword(jason.id, "$argon2id$jason");
  expect(repo.passwordHash(jason.id)).toBe("$argon2id$jason");
  expect(repo.passwordHash(crypto.randomUUID())).toBeNull();
});
