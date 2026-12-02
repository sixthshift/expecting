// Connecting Claude (or another MCP client) to Expecting, by OAuth: where each
// part answers, and what an authorisation request must carry, as /connect
// reads it from its address. Shared by the server (src/server/oauth/) and the
// page (src/app/features/connect/).

import { z } from "zod";

/** Where an MCP client talks to Expecting. */
export const MCP_PATH = "/api/mcp";
/** The authorisation page: behind the password, like every page. */
export const CONNECT_PATH = "/connect";

/** The OAuth endpoints a client finds and calls on its own: open, since they are how a token is got. The routes (src/api/rest/oauth.ts) and the gate both read this. */
export const OAUTH_PATHS = {
  protectedResource: "/.well-known/oauth-protected-resource",
  /** The same, at the address RFC 9728 derives from MCP_PATH. */
  mcpProtectedResource: `/.well-known/oauth-protected-resource${MCP_PATH}`,
  authorizationServer: "/.well-known/oauth-authorization-server",
  register: "/api/oauth/register",
  token: "/api/oauth/token",
  revoke: "/api/oauth/revoke",
} as const;

/** An authorisation request (OAuth 2.1, PKCE with S256 only). `state` and `scope` pass through; `resource`, if sent, must be Expecting's MCP address (RFC 8707). */
export const authorisation = z.object({
  response_type: z.literal("code"),
  client_id: z.string().min(1).max(100),
  redirect_uri: z.url().max(2000),
  code_challenge: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
  code_challenge_method: z.literal("S256"),
  state: z.string().max(2000).optional(),
  scope: z.string().max(500).optional(),
  resource: z.string().max(2000).optional(),
});

export type Authorisation = z.infer<typeof authorisation>;

/** A client may be sent back only over HTTPS, or to this machine (a local client's listener). */
export function redirectAllowed(uri: string): boolean {
  let url: URL;
  try {
    url = new URL(uri);
  } catch {
    return false;
  }
  if (url.hash) return false;
  if (url.protocol === "https:") return true;
  return url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
}

/**
 * The address to send the client back to, with what it gets (a code, or an
 * error), its state, and who answered (`iss`, RFC 9207), so a client talking
 * to several servers can tell which one this is.
 */
export function sendBack(redirectUri: string, params: Record<string, string>, state: string | undefined, issuer: string): string {
  const url = new URL(redirectUri);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  if (state !== undefined) url.searchParams.set("state", state);
  url.searchParams.set("iss", issuer);
  return url.toString();
}

/** Where a redirect sends you, as the consent page names it: the one thing a client can't dress up. */
export function hostOf(uri: string): string {
  return new URL(uri).host;
}
