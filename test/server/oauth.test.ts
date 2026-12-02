import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, test, vi } from "vitest";

// The OAuth endpoints against a real database in a temp DATA_DIR, through a
// whole connection: register, approve (as /connect does), swap, refresh.
let dir: string;
let oauth: typeof import("../../src/server/oauth/endpoints");
let db: typeof import("../../src/server/core/db");
let gate: typeof import("../../src/server/auth/gate");
let bearer: typeof import("../../src/server/oauth/bearer");
let consent: typeof import("../../src/server/oauth/consent");
let ConnectionsRepo: typeof import("../../src/db/models/connections/repo").ConnectionsRepo;
let PeopleRepo: typeof import("../../src/db/models/people/repo").PeopleRepo;

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "expecting-oauth-"));
  vi.stubEnv("DATA_DIR", dir);
  vi.resetModules();
  oauth = await import("../../src/server/oauth/endpoints");
  db = await import("../../src/server/core/db");
  gate = await import("../../src/server/auth/gate");
  bearer = await import("../../src/server/oauth/bearer");
  consent = await import("../../src/server/oauth/consent");
  ({ ConnectionsRepo } = await import("../../src/db/models/connections/repo"));
  ({ PeopleRepo } = await import("../../src/db/models/people/repo"));
});

afterAll(() => {
  db.closeDb();
  rmSync(dir, { recursive: true, force: true });
  vi.unstubAllEnvs();
});

const ORIGIN = "https://expecting.example.ts.net";
const CALLBACK = "https://claude.ai/api/mcp/auth_callback";
const verifier = "a".repeat(43);
const challenge = new Bun.CryptoHasher("sha256").update(verifier).digest("base64url");

function post(path: string, body: string, type = "application/x-www-form-urlencoded") {
  return new Request(`${ORIGIN}${path}`, { method: "POST", headers: { "content-type": type }, body });
}

test("the metadata says where to register, authorise and swap, at the public address", async () => {
  const request = new Request("http://10.0.0.2:9966/.well-known/oauth-authorization-server", {
    headers: { "x-forwarded-proto": "https", "x-forwarded-host": "expecting.example.ts.net" },
  });
  const server = await oauth.authorizationServer(request).json();
  expect(server).toMatchObject({
    issuer: ORIGIN,
    authorization_endpoint: `${ORIGIN}/connect`,
    token_endpoint: `${ORIGIN}/api/oauth/token`,
    code_challenge_methods_supported: ["S256"],
    scopes_supported: [],
    authorization_response_iss_parameter_supported: true,
  });
  const resource = await oauth.protectedResource(request).json();
  expect(resource).toMatchObject({ resource: `${ORIGIN}/api/mcp`, authorization_servers: [ORIGIN], scopes_supported: [] });
});

describe("registering", () => {
  test("refuses an address that isn't HTTPS or this machine", async () => {
    const response = await oauth.register(post("/api/oauth/register", JSON.stringify({ redirect_uris: ["http://evil.example/cb"] }), "application/json"));
    expect(response.status).toBe(400);
    const local = await oauth.register(post("/api/oauth/register", JSON.stringify({ redirect_uris: ["http://localhost:33418/callback"] }), "application/json"));
    expect(local.status).toBe(201);
  });

  test("is limited from one address", async () => {
    const from = (n: number) =>
      oauth.register(
        new Request(`${ORIGIN}/api/oauth/register`, {
          method: "POST",
          headers: { "content-type": "application/json", "x-forwarded-for": "203.0.113.9" },
          body: JSON.stringify({ client_name: `Spam ${n}`, redirect_uris: ["https://spam.example/cb"] }),
        })
      );
    const statuses = [];
    for (let n = 0; n < 21; n++) statuses.push((await from(n)).status);
    expect(statuses.slice(0, 20).every((s) => s === 201)).toBe(true);
    expect(statuses[20]).toBe(429);
  });
});

describe("consenting at /connect", () => {
  const at = new Request(`${ORIGIN}/connect`);
  test("works out Expecting's address from the proxy, or the request itself, with nothing set", () => {
    const client = new ConnectionsRepo(db.getDb()).register("MCPHub", ["https://mcphub.example/oauth/callback"]);
    const proxied = new Request("http://10.0.0.2:9966/connect", { headers: { "x-forwarded-host": "expecting.example.ts.net", "x-forwarded-proto": "https" } });
    expect(consent.consentFor(proxied, client.id, "https://mcphub.example/oauth/callback", `${ORIGIN}/api/mcp`)).toMatchObject({ ok: true, issuer: ORIGIN });
    const direct = new Request("http://localhost:9966/connect");
    expect(consent.consentFor(direct, client.id, "https://mcphub.example/oauth/callback", undefined)).toMatchObject({
      ok: true,
      issuer: "http://localhost:9966",
    });
  });

  test("EXPECTING_URL, if set, is the address whatever the request says", () => {
    vi.stubEnv("EXPECTING_URL", "https://expecting.example.com");
    const client = new ConnectionsRepo(db.getDb()).register("MCPHub", ["https://mcphub.example/oauth/callback"]);
    expect(consent.consentFor(at, client.id, "https://mcphub.example/oauth/callback", undefined)).toMatchObject({
      ok: true,
      issuer: "https://expecting.example.com",
    });
    vi.stubEnv("EXPECTING_URL", "");
  });

  test("names the client and where it sends you back to", () => {
    const client = new ConnectionsRepo(db.getDb()).register("MCPHub", ["https://mcphub.example/oauth/callback"]);
    expect(consent.consentFor(at, client.id, "https://mcphub.example/oauth/callback", `${ORIGIN}/api/mcp`)).toEqual({
      ok: true,
      clientName: "MCPHub",
      sendsTo: "mcphub.example",
      issuer: ORIGIN,
    });
  });

  test("refuses a client it doesn't know, an address it didn't register, or another resource", () => {
    const client = new ConnectionsRepo(db.getDb()).register("MCPHub", ["https://mcphub.example/oauth/callback"]);
    expect(consent.consentFor(at, "nobody", "https://mcphub.example/oauth/callback", undefined)).toEqual({ ok: false, why: "unknown-client" });
    expect(consent.consentFor(at, client.id, "https://evil.example/cb", undefined)).toEqual({ ok: false, why: "bad-redirect" });
    expect(consent.consentFor(at, client.id, "https://mcphub.example/oauth/callback", "https://other.example/api/mcp")).toEqual({
      ok: false,
      why: "bad-resource",
    });
  });
});

test("a whole connection: register, approve, swap the code with its verifier, call, refresh, revoke", async () => {
  const registered = await (
    await oauth.register(post("/api/oauth/register", JSON.stringify({ client_name: "Claude", redirect_uris: [CALLBACK] }), "application/json"))
  ).json();
  const person = new PeopleRepo(db.getDb()).add("Sam", "carrying", "$argon2id$test");
  const code = new ConnectionsRepo(db.getDb()).allow(registered.client_id, person.id, challenge, CALLBACK);

  const wrong = await oauth.token(
    post(
      "/api/oauth/token",
      new URLSearchParams({
        grant_type: "authorization_code",
        client_id: registered.client_id,
        code,
        redirect_uri: CALLBACK,
        code_verifier: "b".repeat(43),
      }).toString()
    )
  );
  expect(wrong.status).toBe(400);

  const again = new ConnectionsRepo(db.getDb()).allow(registered.client_id, person.id, challenge, CALLBACK);
  const swapped = await oauth.token(
    post(
      "/api/oauth/token",
      new URLSearchParams({
        grant_type: "authorization_code",
        client_id: registered.client_id,
        code: again,
        redirect_uri: CALLBACK,
        code_verifier: verifier,
      }).toString()
    )
  );
  const elsewhere = await oauth.token(
    post(
      "/api/oauth/token",
      new URLSearchParams({
        grant_type: "authorization_code",
        client_id: registered.client_id,
        code: again,
        resource: "https://other.example/api/mcp",
      }).toString()
    )
  );
  expect(elsewhere.status).toBe(400);
  expect((await elsewhere.json()).error).toBe("invalid_target");
  expect(swapped.status).toBe(200);
  const tokens = await swapped.json();
  expect(tokens).toMatchObject({ token_type: "Bearer", expires_in: 86_400 });

  const call = new Request(`${ORIGIN}/api/mcp`, { method: "POST", headers: { authorization: `Bearer ${tokens.access_token}` } });
  expect(gate.gate(call)).toBeNull();
  expect(bearer.grantOf(call)?.personId).toBe(person.id);
  expect(bearer.grantOf(new Request(`${ORIGIN}/api/mcp`, { method: "POST", headers: { authorization: "Bearer nonsense" } }))).toBeNull();

  const refreshed = await oauth.token(
    post(
      "/api/oauth/token",
      new URLSearchParams({ grant_type: "refresh_token", client_id: registered.client_id, refresh_token: tokens.refresh_token }).toString()
    )
  );
  expect(refreshed.status).toBe(200);
  expect(bearer.grantOf(call)).toBeNull();
  const fresh = await refreshed.json();
  const next = new Request(`${ORIGIN}/api/mcp`, { method: "POST", headers: { authorization: `Bearer ${fresh.access_token}` } });
  expect(bearer.grantOf(next)?.personId).toBe(person.id);

  await oauth.revoke(post("/api/oauth/revoke", new URLSearchParams({ token: fresh.refresh_token }).toString()));
  expect(bearer.grantOf(next)).toBeNull();
});

test("the OAuth endpoints are open; the rest of /api still isn't", () => {
  for (const path of ["/.well-known/oauth-authorization-server", "/.well-known/oauth-protected-resource/api/mcp", "/api/oauth/token", "/api/oauth/register"]) {
    expect(gate.gate(new Request(`${ORIGIN}${path}`, { method: "POST" }))).toBeNull();
  }
  expect(gate.gate(new Request(`${ORIGIN}/api/oauth/other`, { method: "POST" }))?.status).toBe(401);
});

test("a Basic header that isn't base64 is an unknown client, not a crash", async () => {
  const request = new Request(`${ORIGIN}/api/oauth/token`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", authorization: "Basic %%%not-base64" },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: "x" }).toString(),
  });
  expect((await oauth.token(request)).status).toBe(401);
});
