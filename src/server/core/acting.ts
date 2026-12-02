// Who a server function acts as: the person logged in on this phone, when the
// save was made (src/server/ops/act.ts).

import type { Act } from "../ops/act";
import { getDb } from "./db";
import { madeAt } from "./madeAt";
import { personId } from "./person";

export function acting(): Act {
  return { db: getDb(), personId: personId(), at: madeAt() };
}
