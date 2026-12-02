// How /api/mcp knows who is calling: by the bearer token a client got by
// connecting, never the cookie. Logins off or on, a client needs one.

import { ConnectionsRepo, type Grant } from "../../db/models/connections/repo";
import { OAUTH_PATHS } from "../../lib/connect";
import { getDb } from "../core/db";
import { oauthError } from "./http";
import { publicOrigin } from "./origin";

function bearerOf(request: Request): string | null {
  return request.headers.get("authorization")?.match(/^Bearer\s+(\S+)$/i)?.[1] ?? null;
}

/** Who a request speaks for, by its bearer token; null without a live one. */
export function grantOf(request: Request): Grant | null {
  const token = bearerOf(request);
  return token ? new ConnectionsRepo(getDb()).check(token) : null;
}

/**
 * The 401 for a request with no live token (RFC 6750, 3), pointing at the
 * protected resource's metadata (RFC 9728) so a client can find how to
 * connect. With no token sent it is a challenge; with a dead one, `invalid_token`.
 */
export function bearerRefusal(request: Request): Response {
  const metadata = `${publicOrigin(request)}${OAUTH_PATHS.mcpProtectedResource}`;
  const sent = bearerOf(request) !== null;
  const challenge = sent
    ? `Bearer error="invalid_token", error_description="Connect again", resource_metadata="${metadata}"`
    : `Bearer resource_metadata="${metadata}"`;
  return oauthError("invalid_token", sent ? "Connect again" : "Connect first", 401, { "www-authenticate": challenge });
}
