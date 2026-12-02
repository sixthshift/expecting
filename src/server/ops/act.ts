// The operations: every change that both doors make, the app's server
// functions (src/api/rpc/) and Claude's tools (src/api/mcp/tools/), goes
// through one here, so a rule is written once and holds for both. Each takes
// who is acting and when (`Act`), and an input it checks against its own
// schema, the one the server function validates with; a broken rule is
// `Refused`, with why, in words fit for either door. Finding a thing by an id
// a caller got wrong stays with the door, which knows how to say so.
//
// `at` is when the change was made: the phone's stamp for a save that waited
// in the outbox (src/server/core/madeAt.ts), so a rule about "still ahead" is
// judged as it stood then.

import type { Database } from "bun:sqlite";
import { ZodError } from "zod";

/** Who is acting, on which store, and when. */
export type Act = { db: Database; personId: string; at: Date };

/** A change a rule doesn't allow. */
export class Refused extends Error {
  override readonly name = "Refused";
}

/** Why `error` refused a change, in words; null when it is a fault rather than a refusal. */
export function refusalOf(error: unknown): string | null {
  if (error instanceof Refused) return error.message;
  if (error instanceof ZodError) return error.issues.map((i) => (i.path.length > 0 ? `${i.path.join(".")}: ${i.message}` : i.message)).join("; ");
  return null;
}
