// First, for its side effect: Start reads it as its handler module loads.
import "./server/shellMode";
import type { Register } from "@tanstack/react-router";
import type { RequestHandler } from "@tanstack/react-start/server";
import { createStartHandler, defaultStreamHandler } from "@tanstack/react-start/server";
import { loginOn } from "./server/auth/gate";
import { getDb } from "./server/core/db";
import { hardened } from "./server/core/headers";

// Open (making DATA_DIR if need be) and migrate before the first request; a broken volume fails the start, not a user.
getDb();
// Read EXPECTING_LOGIN here too: a value that is neither on nor off throws.
// Nitro loads this module on the first request, not at listen, so that request
// is a 500 with the reason in the log, and the healthcheck goes unhealthy.
loginOn();

const handler: RequestHandler<Register> = createStartHandler(defaultStreamHandler);

/** Every response, page, API or redirect, goes out hardened (src/server/core/headers.ts). */
export default { fetch: async (...args: Parameters<typeof handler>) => hardened(await handler(...args)) };
