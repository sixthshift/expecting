// The Journal: notes and letters, movements, sickness and cravings, feelings
// and firsts (src/api/rpc/{journal,appetite,feelings,firsts}.ts,
// src/api/mcp/tools/journal.ts). Shared, but for a feeling's words, which are
// only ever its own person's: only they change it or take it back.

import { z } from "zod";
import { AppetiteRepo } from "../../db/models/appetite/repo";
import { FeelingsRepo } from "../../db/models/feelings/repo";
import { FirstsRepo } from "../../db/models/firsts/repo";
import { JournalRepo } from "../../db/models/journal/repo";
import { isISODate, TIME } from "../../lib/dates";
import { APPETITE_KINDS, type AppetiteEntry, type AppetiteKind, HOWS, isWhole } from "../../lib/journal/appetite";
import { isOwn, type OwnFeeling, STEPS, WORDS } from "../../lib/journal/feelings";
import { FIRST_KEYS, type FirstKey, type FirstMark } from "../../lib/journal/firsts";
import type { JournalEntry } from "../../lib/journal/journal";
import { type Act, Refused } from "./act";

const day = z.string().refine(isISODate, "Not a date");

export const noteInput = z
  .object({
    id: z.uuid(),
    day,
    time: z.string().regex(TIME).nullable(),
    body: z.string().trim().min(1).max(10_000),
    /** A letter to the baby, perhaps from both of you. */
    kind: z.enum(["note", "letter"]),
    fromBoth: z.boolean(),
  })
  .strict();

export const movementInput = z
  .object({
    id: z.uuid(),
    day,
    time: z.string().regex(TIME),
    body: z.string().trim().max(10_000),
    different: z.boolean(),
  })
  .strict();

export function addNote(act: Act, input: z.input<typeof noteInput>): JournalEntry {
  return new JournalRepo(act.db).add(noteInput.parse(input), act.personId, act.at);
}

export function editNote(act: Act, input: z.input<typeof noteInput>): void {
  new JournalRepo(act.db).edit(noteInput.parse(input), act.personId, act.at);
}

export function addMovement(act: Act, input: z.input<typeof movementInput>): JournalEntry {
  return new JournalRepo(act.db).addMovement(movementInput.parse(input), act.personId, act.at);
}

export function editMovement(act: Act, input: z.input<typeof movementInput>): void {
  new JournalRepo(act.db).editMovement(movementInput.parse(input), act.personId, act.at);
}

/** Take a note, letter or movement away (only of that kind, if given); what it was, or null if there's none. */
export function deleteEntry(act: Act, id: string, kind?: JournalEntry["kind"]): JournalEntry | null {
  const repo = new JournalRepo(act.db);
  const was = repo.list().find((e) => e.id === id && (kind === undefined || e.kind === kind)) ?? null;
  if (was) repo.delete(id);
  return was;
}

export const appetiteFields = {
  id: z.uuid(),
  kind: z.enum(APPETITE_KINDS),
  day,
  time: z.string().regex(TIME).nullable(),
  how: z.enum(HOWS).nullable(),
  what: z.string().max(200).nullable(),
  note: z.string().max(10_000).nullable(),
};

/** Sickness says how bad; a craving or something gone off says what. */
export const APPETITE_WHOLE = "Sickness needs how bad, and a craving what";

export const appetiteInput = z.object(appetiteFields).strict().refine(isWhole, APPETITE_WHOLE);

export function addAppetite(act: Act, input: z.input<typeof appetiteInput>): AppetiteEntry {
  return new AppetiteRepo(act.db).add(appetiteInput.parse(input), act.personId, act.at);
}

export function editAppetite(act: Act, input: z.input<typeof appetiteInput>): void {
  new AppetiteRepo(act.db).edit(appetiteInput.parse(input), act.personId, act.at);
}

/** Take sickness, a craving or something gone off away (only of that kind, if given); what it was, or null if there's none. */
export function deleteAppetite(act: Act, id: string, kind?: AppetiteKind): AppetiteEntry | null {
  const repo = new AppetiteRepo(act.db);
  const was = repo.list().find((e) => e.id === id && (kind === undefined || e.kind === kind)) ?? null;
  if (was) repo.delete(id);
  return was;
}

export const feelingInput = z
  .object({
    id: z.uuid(),
    day,
    time: z.string().regex(TIME).nullable(),
    step: z.enum(STEPS),
    words: z
      .array(z.enum(WORDS))
      .max(WORDS.length)
      .transform((words) => [...new Set(words)]),
    note: z.string().max(10_000).nullable(),
  })
  .strict();

export function addFeeling(act: Act, input: z.input<typeof feelingInput>): OwnFeeling {
  return new FeelingsRepo(act.db).add(feelingInput.parse(input), act.personId, act.at);
}

export function changeFeeling(act: Act, input: z.input<typeof feelingInput>): void {
  if (!new FeelingsRepo(act.db).change(feelingInput.parse(input), act.personId)) throw new Refused("Only the person it's about can change it.");
}

/** Take a feeling of your own away; what it was, or null if there's none. The other's is theirs alone to take back. */
export function deleteFeeling(act: Act, id: string): OwnFeeling | null {
  const repo = new FeelingsRepo(act.db);
  const was = repo.list(act.personId).find((f) => f.id === id) ?? null;
  if (!was) return null;
  if (!isOwn(was)) throw new Refused("That's the other parent's feeling: only they can take it back.");
  repo.delete(id, act.personId);
  return was;
}

export const firstKey = z.enum(FIRST_KEYS);

export function markFirst(act: Act, key: FirstKey, on: string): void {
  new FirstsRepo(act.db).mark(firstKey.parse(key), day.parse(on), act.personId, act.at);
}

/** Unmark a first; what it was, or null if it wasn't marked. */
export function unmarkFirst(act: Act, key: FirstKey): FirstMark | null {
  const repo = new FirstsRepo(act.db);
  const was = repo.list().find((f) => f.key === key && f.day) ?? null;
  if (was) repo.unmark(key);
  return was;
}
