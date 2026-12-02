// The OAuth 2.1 endpoints an MCP client finds and uses on its own: the two
// metadata documents, dynamic registration, the token endpoint and
// revocation. All open (they are how a token is got); the authorising itself
// is the page /connect, behind the password (./consent.ts). Clients are
// public: no secret, PKCE instead. Expecting has no scopes: a connection can
// do what the person who allowed it can.

import { z } from "zod";
import { ConnectionsRepo } from "../../db/models/connections/repo";
import { CONNECT_PATH, OAUTH_PATHS, redirectAllowed } from "../../lib/connect";
import { clientKey } from "../auth/gate";
import { LoginLimiter } from "../auth/password";
import { getDb } from "../core/db";
import { json, oauthError } from "./http";
import { mcpResource, publicOrigin, resourceMatches } from "./origin";

/** GET /.well-known/oauth-protected-resource[/api/mcp]: what /api/mcp is and who authorises it (RFC 9728). */
export function protectedResource(request: Request): Response {
  const origin = publicOrigin(request);
  return json({
    resource: mcpResource(request),
    authorization_servers: [origin],
    bearer_methods_supported: ["header"],
    scopes_supported: [],
    resource_name: "Expecting",
  });
}

/** GET /.well-known/oauth-authorization-server: where to register, authorise and swap codes (RFC 8414). */
export function authorizationServer(request: Request): Response {
  const origin = publicOrigin(request);
  return json({
    issuer: origin,
    authorization_endpoint: `${origin}${CONNECT_PATH}`,
    token_endpoint: `${origin}${OAUTH_PATHS.token}`,
    registration_endpoint: `${origin}${OAUTH_PATHS.register}`,
    revocation_endpoint: `${origin}${OAUTH_PATHS.revoke}`,
    scopes_supported: [],
    response_types_supported: ["code"],
    grant_types_supported: ["authorization_code", "refresh_token"],
    code_challenge_methods_supported: ["S256"],
    token_endpoint_auth_methods_supported: ["none"],
    revocation_endpoint_auth_methods_supported: ["none"],
    authorization_response_iss_parameter_supported: true,
  });
}

const registration = z.object({
  client_name: z.string().trim().min(1).max(100).optional(),
  redirect_uris: z.array(z.string().max(2000)).min(1).max(10),
});

/** Registering is open to anyone: this many an hour from one address, and this many waiting to be connected in all. */
export const registrations = new LoginLimiter(20, 60 * 60_000);
const MAX_UNCONNECTED = 100;

/** POST /api/oauth/register: a client registers itself (RFC 7591). Every one is public, whatever it asked for. */
export async function register(request: Request, now: Date = new Date()): Promise<Response> {
  const from = clientKey(request);
  if (registrations.locked(from, now.getTime())) return oauthError("too_many_requests", "Too many registrations: try again later", 429);
  const parsed = registration.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return oauthError("invalid_client_metadata", "Needs redirect_uris");
  const { client_name, redirect_uris } = parsed.data;
  if (!redirect_uris.every(redirectAllowed)) return oauthError("invalid_redirect_uri", "Redirects go over HTTPS, or to this machine");
  const repo = new ConnectionsRepo(getDb());
  repo.prune(now);
  if (repo.unconnectedClients() >= MAX_UNCONNECTED) return oauthError("too_many_requests", "Too many clients waiting to connect: try again later", 429);
  registrations.fail(from, now.getTime());
  const client = repo.register(client_name ?? "An assistant", redirect_uris, now);
  return json(
    {
      client_id: client.id,
      client_id_issued_at: Math.floor(now.getTime() / 1000),
      client_name: client.name,
      redirect_uris: client.redirectUris,
      token_endpoint_auth_method: "none",
      grant_types: ["authorization_code", "refresh_token"],
      response_types: ["code"],
    },
    201
  );
}

/** Whether `verifier` answers `challenge`: its SHA-256, base64url (PKCE S256). */
export function pkceMatches(verifier: string, challenge: string): boolean {
  if (!/^[A-Za-z0-9._~-]{43,128}$/.test(verifier)) return false;
  return new Bun.CryptoHasher("sha256").update(verifier).digest("base64url") === challenge;
}

/** The client id in a Basic header's credentials; null when they aren't base64 or its words aren't encoded right. */
function clientIdOf(basic: string): string | null {
  try {
    return decodeURIComponent(atob(basic).split(":")[0] ?? "") || null;
  } catch {
    return null;
  }
}

/** The form a token or revocation request sends, with a client id from Basic auth if it came that way. */
async function form(request: Request): Promise<URLSearchParams> {
  const params = new URLSearchParams(await request.text().catch(() => ""));
  const basic = request.headers.get("authorization")?.match(/^Basic\s+(.+)$/i)?.[1];
  if (basic && !params.has("client_id")) {
    const id = clientIdOf(basic);
    if (id) params.set("client_id", id);
  }
  return params;
}

/** POST /api/oauth/token: a code, with its verifier, or a refresh token, for new tokens. */
export async function token(request: Request, now: Date = new Date()): Promise<Response> {
  const params = await form(request);
  const clientId = params.get("client_id") ?? "";
  const repo = new ConnectionsRepo(getDb());
  repo.prune(now);
  if (!repo.client(clientId)) return oauthError("invalid_client", "Unknown client: register again", 401);
  if (!resourceMatches(params.get("resource"), request)) return oauthError("invalid_target", `Expecting answers only for ${mcpResource(request)}`);
  let tokens: ReturnType<ConnectionsRepo["redeem"]>;
  switch (params.get("grant_type")) {
    case "authorization_code": {
      const verifier = params.get("code_verifier") ?? "";
      tokens = repo.redeem(params.get("code") ?? "", clientId, params.get("redirect_uri") ?? "", (challenge) => pkceMatches(verifier, challenge), now);
      break;
    }
    case "refresh_token":
      tokens = repo.refresh(params.get("refresh_token") ?? "", clientId, now);
      break;
    default:
      return oauthError("unsupported_grant_type", "A code or a refresh token");
  }
  if (!tokens) return oauthError("invalid_grant", "That has expired or was already used: connect again");
  return json({ access_token: tokens.accessToken, token_type: "Bearer", expires_in: tokens.expiresIn, refresh_token: tokens.refreshToken });
}

/** POST /api/oauth/revoke: drop a token (RFC 7009); a refresh token ends its connection. Always a 200, known or not. */
export async function revoke(request: Request): Promise<Response> {
  const t = (await form(request)).get("token");
  if (t) new ConnectionsRepo(getDb()).revoke(t);
  return json({});
}
