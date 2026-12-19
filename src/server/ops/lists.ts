// The lists (the shopping and the bag): lines of your own, and marking any
// line (src/api/rpc/lists.ts, src/api/mcp/tools/planner.ts).

import { z } from "zod";
import { isBuiltInLineId } from "../../content";
import { ListsRepo } from "../../db/models/lists/repo";
import { listOf, takesOwnSections } from "../../lib/planner/lists/builtIn";
import { HOWS, type How, LINE_STATES, type OwnLineRow } from "../../lib/planner/lists/lines";
import { type Act, Refused } from "./act";

export const lineTitle = z
  .string()
  .transform((t) => t.trim())
  .refine((t) => t.length > 0 && t.length <= 200, "a title of 1–200 characters");

/** A list that's there: the shopping or the bag. */
export function hasList(listId: string): boolean {
  return listOf(listId) !== undefined;
}

/** None, one of the list's sections, or on the shopping one of your own. */
export function fitsSection(act: Act, listId: string, section: string | null): boolean {
  if (section === null || section in (listOf(listId)?.sections ?? {})) return true;
  return takesOwnSections(listId) && new ListsRepo(act.db).hasSection(section);
}

export const lineInput = z.object({ id: z.uuid(), listId: z.string().min(1).max(100), title: lineTitle, section: z.string().max(100).nullable() }).strict();

export function addLine(act: Act, input: z.input<typeof lineInput>): OwnLineRow {
  const data = lineInput.parse(input);
  if (!hasList(data.listId)) throw new Refused(`No list ${data.listId}.`);
  if (!fitsSection(act, data.listId, data.section)) throw new Refused(`No section ${data.section} on ${data.listId}.`);
  return new ListsRepo(act.db).addLine(data, act.personId, act.at);
}

/** Change a line of your own: its words, and its section. One taken away meanwhile is left gone. */
export function changeLine(act: Act, input: { id: string; title: string; section: string | null }): void {
  const data = z
    .object({ id: z.uuid(), title: lineTitle, section: z.string().max(100).nullable() })
    .strict()
    .parse(input);
  const repo = new ListsRepo(act.db);
  const line = repo.all().ownLines.find((l) => l.id === data.id);
  if (!line) return;
  if (!fitsSection(act, line.listId, data.section)) throw new Refused(`No section ${data.section} on ${line.listId}.`);
  repo.changeLine(data.id, data);
}

export const markInput = z
  .object({
    lineId: z.string().min(1).max(200),
    state: z.enum(LINE_STATES).nullable(),
    how: z.enum(Object.keys(HOWS) as [How, ...How[]]).nullable(),
    note: z.string().max(500).nullable(),
  })
  .strict();

/** Mark where a line is up to: a built-in line, or one of yours. */
export function markLine(act: Act, input: z.input<typeof markInput>): void {
  const data = markInput.parse(input);
  const repo = new ListsRepo(act.db);
  if (!isBuiltInLineId(data.lineId) && !repo.hasLine(data.lineId)) throw new Refused(`No line ${data.lineId}.`);
  repo.mark(data.lineId, data, act.personId, act.at);
}

/** Take a line of your own away, and its mark; what it was, or null if it isn't one (a built-in line is marked not needed instead). */
export function deleteLine(act: Act, id: string): OwnLineRow | null {
  const repo = new ListsRepo(act.db);
  const was = repo.all().ownLines.find((l) => l.id === id) ?? null;
  if (was) repo.deleteLine(id);
  return was;
}
