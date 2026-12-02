import { createRoute } from "@tanstack/react-router";
import { OAUTH_PATHS } from "../../lib/connect";
import { rootRoute } from "../../routes/root";
import { authorizationServer, protectedResource, register, revoke, token } from "../../server/oauth/endpoints";
import { preflight } from "../../server/oauth/http";

// How an MCP client finds out how to connect, registers, and gets and drops
// tokens (src/server/oauth/endpoints.ts), at OAUTH_PATHS, which the gate keeps
// open: the authorising is /connect, behind the password.

type Handler = (request: Request) => Response | Promise<Response>;

function open(path: string, method: "GET" | "POST", handle: Handler) {
  return createRoute({
    getParentRoute: () => rootRoute,
    path,
    server: { handlers: { [method]: ({ request }: { request: Request }) => handle(request), OPTIONS: () => preflight() } },
  });
}

export const oauthRoutes = [
  open(OAUTH_PATHS.protectedResource, "GET", protectedResource),
  open(OAUTH_PATHS.mcpProtectedResource, "GET", protectedResource),
  open(OAUTH_PATHS.authorizationServer, "GET", authorizationServer),
  open(OAUTH_PATHS.register, "POST", (request) => register(request)),
  open(OAUTH_PATHS.token, "POST", (request) => token(request)),
  open(OAUTH_PATHS.revoke, "POST", revoke),
] as const;
