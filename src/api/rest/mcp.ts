import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { createRoute } from "@tanstack/react-router";
import { MCP_PATH } from "../../lib/connect";
import { rootRoute } from "../../routes/root";
import { bearerRefusal, grantOf } from "../../server/oauth/bearer";
import { oauthError, preflight, withCors } from "../../server/oauth/http";
import { originAllowed } from "../../server/oauth/origin";
import { mcpServer } from "../mcp/server";

/**
 * /api/mcp: Expecting for Claude (src/api/mcp/). Streamable HTTP, stateless:
 * a server and a transport per request, answered as JSON, nothing kept
 * between. A request from a page not allowed to call it is a 403 (`originAllowed`,
 * against DNS rebinding); then it is judged by its bearer token, never the
 * cookie: without a live one, a 401 pointing at how to get one
 * (src/server/oauth/bearer.ts).
 */
export async function handleMcp(request: Request): Promise<Response> {
  if (!originAllowed(request)) return oauthError("forbidden_origin", "Not from a page allowed to call Expecting", 403);
  const grant = grantOf(request);
  if (!grant) return bearerRefusal(request);
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  const server = mcpServer(grant);
  await server.connect(transport);
  return withCors(await transport.handleRequest(request));
}

export const mcpRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: MCP_PATH,
  server: {
    handlers: {
      POST: ({ request }) => handleMcp(request),
      GET: ({ request }) => handleMcp(request),
      DELETE: ({ request }) => handleMcp(request),
      OPTIONS: () => preflight(),
    },
  },
});
