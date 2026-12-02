// Where Expecting is reached from outside: EXPECTING_URL when it is set
// (https://expecting.example.ts.net), else what the proxy in front says, else
// the request's own. Every address Expecting hands out is built on it: the
// OAuth metadata, the redirect to log in, the MCP address Settings shows.
//
// Without EXPECTING_URL the address is whatever a request's headers say, so
// anyone can make it say anything: fine for a redirect to log in, not for
// letting a client in. Connecting needs EXPECTING_URL, but on this machine
// (a dev server, e2e), where the request's own address is the true one.

import { MCP_PATH } from "../../lib/connect";

type Env = Record<string, string | undefined>;

/** EXPECTING_URL's origin, if it is set. */
export function fixedOrigin(env: Env = process.env): string | null {
  const set = env.EXPECTING_URL?.trim();
  return set ? new URL(set).origin : null;
}

const LOOPBACK = new Set(["localhost", "127.0.0.1", "[::1]"]);

/** Whether `origin` (or a URL) is this machine's. */
export function isLoopback(origin: string): boolean {
  try {
    return LOOPBACK.has(new URL(origin).hostname);
  } catch {
    return false;
  }
}

/** Whether Expecting's public address can be trusted: EXPECTING_URL is set, or the request is on this machine and never left it. */
export function addressKnown(request: Request, env: Env = process.env): boolean {
  if (fixedOrigin(env)) return true;
  return isLoopback(request.url) && !request.headers.has("x-forwarded-host");
}

/**
 * Whether a request to /api/mcp came from a page allowed to make it (the MCP
 * spec's guard against DNS rebinding): none (a server-side client, which
 * sends no Origin), EXPECTING_URL's own, or this machine's. Never one the
 * request's own headers vouch for, since a rebound name brings its own.
 */
export function originAllowed(request: Request, env: Env = process.env): boolean {
  const origin = request.headers.get("origin");
  if (origin === null) return true;
  return origin === fixedOrigin(env) || isLoopback(origin);
}

/** The public origin, no trailing slash. */
export function publicOrigin(request: Request, env: Env = process.env): string {
  const set = fixedOrigin(env);
  if (set) return set;
  const url = new URL(request.url);
  const proto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const host = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  return `${proto || url.protocol.replace(":", "")}://${host || url.host}`;
}

/** The MCP endpoint's public address: the protected resource, as the metadata names it and a client sends it back (`resource`). */
export function mcpResource(request: Request): string {
  return `${publicOrigin(request)}${MCP_PATH}`;
}

/** Whether a client's `resource` (RFC 8707) names Expecting's MCP endpoint; a trailing slash is the same address. None sent is fine. */
export function resourceMatches(resource: string | null | undefined, request: Request): boolean {
  if (!resource) return true;
  return resource.replace(/\/+$/, "") === mcpResource(request);
}
