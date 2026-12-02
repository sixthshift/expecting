// What /connect may allow (src/api/rpc/connections.ts asks): an
// authorisation request from a client Expecting knows, to an address it
// registered, for Expecting's own MCP endpoint, with logins on and Expecting
// sure of its own public address (./origin.ts, `addressKnown`). Anything else
// is refused on the page and nothing is sent back, since where to send it
// can't be trusted.

import { ConnectionsRepo } from "../../db/models/connections/repo";
import { hostOf } from "../../lib/connect";
import { loginOn } from "../auth/gate";
import { getDb } from "../core/db";
import { addressKnown, publicOrigin, resourceMatches } from "./origin";

/** Why a request can't go ahead. */
export type Refused = "login-off" | "no-address" | "unknown-client" | "bad-redirect" | "bad-resource";

/**
 * What the page can say about a request: who's asking, where it sends you
 * back to (the one thing a client can't dress up, so the page names it), and
 * who answers (`iss`); or why it can't go ahead.
 */
export type Consent = { ok: true; clientName: string; sendsTo: string; issuer: string } | { ok: false; why: Refused };

export function consentFor(request: Request, clientId: string, redirectUri: string, resource: string | undefined): Consent {
  if (!loginOn()) return { ok: false, why: "login-off" };
  if (!addressKnown(request)) return { ok: false, why: "no-address" };
  const client = new ConnectionsRepo(getDb()).client(clientId);
  if (!client) return { ok: false, why: "unknown-client" };
  if (!client.redirectUris.includes(redirectUri)) return { ok: false, why: "bad-redirect" };
  if (!resourceMatches(resource, request)) return { ok: false, why: "bad-resource" };
  return { ok: true, clientName: client.name, sendsTo: hostOf(redirectUri), issuer: publicOrigin(request) };
}
