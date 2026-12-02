// Sickness and cravings: being sick, a craving, or something gone off. Shared,
// as notes are: either of you keeps one, sees all, and can change any; each
// says who kept it and who changed it last (src/lib/journal/appetite.ts).

import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { AppetiteRepo } from "../../db/models/appetite/repo";
import { type AppetiteEntry, type AppetiteInput, isWhole, tidy } from "../../lib/journal/appetite";
import { save, stamped } from "../../lib/outbox";
import { acting } from "../../server/core/acting";
import { getDb } from "../../server/core/db";
import { known } from "../../server/core/person";
import * as ops from "../../server/ops/journal";
import { queryHook } from "../queryHook";

const entry = ops.appetiteInput;

const listAppetite = createServerFn({ method: "GET" }).handler(() => new AppetiteRepo(getDb()).list());

const addAppetite = createServerFn({ method: "POST" })
  .validator(entry)
  .handler(({ data }) => ops.addAppetite(acting(), data));

const editAppetite = createServerFn({ method: "POST" })
  .validator(entry)
  .handler(({ data }) => ops.editAppetite(acting(), data));

const restoreAppetite = createServerFn({ method: "POST" })
  .validator(
    z
      .object({
        ...ops.appetiteFields,
        by: z.uuid().nullable(),
        createdAt: z.iso.datetime(),
        editedBy: z.uuid().nullable(),
        editedAt: z.iso.datetime().nullable(),
      })
      .strict()
      .refine(isWhole, ops.APPETITE_WHOLE)
  )
  .handler(({ data }) => new AppetiteRepo(getDb()).restore({ ...data, by: known(data.by), editedBy: known(data.editedBy) }));

const deleteAppetite = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.uuid() }).strict())
  .handler(({ data }) => {
    ops.deleteAppetite(acting(), data.id);
  });

/** Every sickness, craving and thing gone off, kept by either of you. */
export type Appetite = AppetiteEntry[];
export const appetiteQuery = queryOptions({ queryKey: ["appetite"], queryFn: (): Promise<Appetite> => listAppetite() });

/** Sickness and cravings' saves, through the outbox (src/app/model/outbox.ts): each shows at once, and is sent when it can be. */
export const appetiteSaves = {
  addAppetite: save({
    key: "addAppetite",
    query: appetiteQuery.queryKey,
    send: (data: AppetiteInput, made) => addAppetite({ data, headers: stamped(made) }),
    apply: (entries: Appetite, input, made) =>
      entries.some((e) => e.id === input.id) ? entries : [...entries, { ...tidy(input), by: made.by, createdAt: made.at, editedBy: null, editedAt: null }],
  }),
  editAppetite: save({
    key: "editAppetite",
    query: appetiteQuery.queryKey,
    send: (data: AppetiteInput, made) => editAppetite({ data, headers: stamped(made) }),
    apply: (entries: Appetite, input, made) => entries.map((e) => (e.id === input.id ? { ...e, ...tidy(input), editedBy: made.by, editedAt: made.at } : e)),
  }),
  restoreAppetite: save({
    key: "restoreAppetite",
    query: appetiteQuery.queryKey,
    send: (data: AppetiteEntry, made) => restoreAppetite({ data, headers: stamped(made) }),
    apply: (entries: Appetite, entry) => (entries.some((e) => e.id === entry.id) ? entries : [...entries, entry]),
  }),
  deleteAppetite: save({
    key: "deleteAppetite",
    query: appetiteQuery.queryKey,
    send: (data: { id: string }, made) => deleteAppetite({ data, headers: stamped(made) }),
    apply: (entries: Appetite, { id }) => entries.filter((e) => e.id !== id),
  }),
};

export const useAppetiteQuery = queryHook(appetiteQuery);
