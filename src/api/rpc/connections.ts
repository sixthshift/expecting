// Claude, or another MCP client, connected to Expecting (src/api/rest/mcp.ts).
// /connect is where a client is let in: it asks whether to allow it, as
// whoever is logged in, and allowing it sends the client back with a code.
// Settings gives the address to add Expecting at, lists what's connected, and
// disconnects one.

import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { ConnectionsRepo } from "../../db/models/connections/repo";
import { authorisation, sendBack } from "../../lib/connect";
import { save } from "../../lib/outbox";
import { getDb } from "../../server/core/db";
import { personId } from "../../server/core/person";
import { consentFor } from "../../server/oauth/consent";
import { mcpResource } from "../../server/oauth/origin";
import { queryHook } from "../queryHook";

export type { Consent } from "../../server/oauth/consent";

const consentRequest = z.object({ clientId: z.string().max(100), redirectUri: z.string().max(2000), resource: z.string().max(2000).optional() }).strict();

/** Who is asking to connect, and where it sends you back to, if the request can go ahead. */
const getConsent = createServerFn({ method: "GET" })
  .validator(consentRequest)
  .handler(({ data }) => consentFor(getRequest(), data.clientId, data.redirectUri, data.resource));

/** Let the client in as whoever is logged in: where to send the browser, with its code. */
export const allowConnection = createServerFn({ method: "POST" })
  .validator(z.object({ request: authorisation }).strict())
  .handler(({ data: { request } }) => {
    const consent = consentFor(getRequest(), request.client_id, request.redirect_uri, request.resource);
    if (!consent.ok) throw new Error(`Can't connect: ${consent.why}`);
    const code = new ConnectionsRepo(getDb()).allow(request.client_id, personId(), request.code_challenge, request.redirect_uri);
    return { to: sendBack(request.redirect_uri, { code }, request.state, consent.issuer) };
  });

/** Where to add Expecting in Claude: its public MCP address, as the server sees it from outside (src/server/oauth/origin.ts). */
const getMcpAddress = createServerFn({ method: "GET" }).handler(() => mcpResource(getRequest()));

const listConnections = createServerFn({ method: "GET" }).handler(() => new ConnectionsRepo(getDb()).list());

const disconnect = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.uuid() }).strict())
  .handler(({ data }) => new ConnectionsRepo(getDb()).disconnect(data.id));

export type Connections = Awaited<ReturnType<typeof listConnections>>;
export const connectionsQuery = queryOptions({ queryKey: ["connections"], queryFn: () => listConnections() });
export const mcpAddressQuery = queryOptions({ queryKey: ["mcpAddress"], queryFn: () => getMcpAddress(), staleTime: Number.POSITIVE_INFINITY });

export function consentQuery(clientId: string, redirectUri: string, resource: string | undefined) {
  return queryOptions({
    queryKey: ["consent", clientId, redirectUri, resource ?? null],
    queryFn: () => getConsent({ data: { clientId, redirectUri, resource } }),
  });
}

/** Disconnecting, through the outbox (src/app/model/outbox.ts). Allowing isn't: it needs the server there and then. */
export const connectionsSaves = {
  disconnect: save({
    key: "disconnect",
    query: connectionsQuery.queryKey,
    send: (data: { id: string }) => disconnect({ data }),
    apply: (connections: Connections, { id }) => connections.filter((c) => c.id !== id),
  }),
};

export const useConnectionsQuery = queryHook(connectionsQuery);
export const useMcpAddressQuery = queryHook(mcpAddressQuery);
