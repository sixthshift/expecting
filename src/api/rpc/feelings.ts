// How you're feeling. The step is shared, so either of you sees the other's;
// the words and the note are only ever sent to the phone of the person they're
// about, and only they can change or delete one (src/lib/journal/feelings.ts).

import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { FeelingsRepo, type NewFeeling } from "../../db/models/feelings/repo";
import { type Feeling, isOwn, type OwnFeeling } from "../../lib/journal/feelings";
import { save, stamped } from "../../lib/outbox";
import { acting } from "../../server/core/acting";
import { getDb } from "../../server/core/db";
import { personId } from "../../server/core/person";
import * as ops from "../../server/ops/journal";
import { queryHook } from "../queryHook";

const feeling = ops.feelingInput;

const listFeelings = createServerFn({ method: "GET" }).handler(() => new FeelingsRepo(getDb()).list(personId()));

const addFeeling = createServerFn({ method: "POST" })
  .validator(feeling)
  .handler(({ data }) => ops.addFeeling(acting(), data));

const changeFeeling = createServerFn({ method: "POST" })
  .validator(feeling)
  .handler(({ data }) => ops.changeFeeling(acting(), data));

const deleteFeeling = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.uuid() }).strict())
  .handler(({ data }) => {
    ops.deleteFeeling(acting(), data.id);
  });

/** Every feeling, as this phone's person may see it: their own whole, the other's step only. */
export type Feelings = (Feeling | OwnFeeling)[];
export const feelingsQuery = queryOptions({ queryKey: ["feelings"], queryFn: (): Promise<Feelings> => listFeelings() });

type FeelingInput = NewFeeling;

/** A note as kept: trimmed, and nothing at all rather than blank. */
const noteOf = (note: string | null) => note?.trim() || null;
const wordsOf = (words: FeelingInput["words"]) => [...new Set(words)];

/** The feelings' saves, through the outbox (src/app/model/outbox.ts): each shows at once, and is sent when it can be. */
export const feelingsSaves = {
  addFeeling: save({
    key: "addFeeling",
    query: feelingsQuery.queryKey,
    send: (data: FeelingInput, made) => addFeeling({ data, headers: stamped(made) }),
    apply: (feelings: Feelings, input, made) =>
      feelings.some((f) => f.id === input.id)
        ? feelings
        : [...feelings, { ...input, words: wordsOf(input.words), note: noteOf(input.note), by: made.by ?? "", createdAt: made.at }],
  }),
  changeFeeling: save({
    key: "changeFeeling",
    query: feelingsQuery.queryKey,
    send: (data: FeelingInput, made) => changeFeeling({ data, headers: stamped(made) }),
    apply: (feelings: Feelings, { id, day, time, step, words, note }) =>
      feelings.map((f) => (f.id === id && isOwn(f) ? { ...f, day, time, step, words: wordsOf(words), note: noteOf(note) } : f)),
  }),
  deleteFeeling: save({
    key: "deleteFeeling",
    query: feelingsQuery.queryKey,
    send: (data: { id: string }, made) => deleteFeeling({ data, headers: stamped(made) }),
    apply: (feelings: Feelings, { id }) => feelings.filter((f) => f.id !== id || !isOwn(f)),
  }),
};

export const useFeelingsQuery = queryHook(feelingsQuery);
