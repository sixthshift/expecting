import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { type Lists, ListsRepo } from "../../db/models/lists/repo";
import { save, stamped } from "../../lib/outbox";
import type { How, LineState, Mark } from "../../lib/planner/lists/lines";
import { acting } from "../../server/core/acting";
import { getDb } from "../../server/core/db";
import { madeAt } from "../../server/core/madeAt";
import { personId } from "../../server/core/person";
import * as ops from "../../server/ops/lists";
import { queryHook } from "../queryHook";

const title = ops.lineTitle;

const id = z.object({ id: z.uuid() }).strict();

const getLists = createServerFn({ method: "GET" }).handler(() => new ListsRepo(getDb()).all());

const addSection = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.uuid(), title }).strict())
  .handler(({ data }) => new ListsRepo(getDb()).addSection(data, personId(), madeAt()));

const renameSection = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.uuid(), title }).strict())
  .handler(({ data }) => new ListsRepo(getDb()).renameSection(data.id, data.title));

const deleteSection = createServerFn({ method: "POST" })
  .validator(id)
  .handler(({ data }) => new ListsRepo(getDb()).deleteSection(data.id));

const addLine = createServerFn({ method: "POST" })
  .validator(ops.lineInput)
  .handler(({ data }) => ops.addLine(acting(), data));

const changeLine = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.uuid(), title, section: z.string().max(100).nullable() }).strict())
  .handler(({ data }) => ops.changeLine(acting(), data));

const deleteLine = createServerFn({ method: "POST" })
  .validator(id)
  .handler(({ data }) => {
    ops.deleteLine(acting(), data.id);
  });

const markLine = createServerFn({ method: "POST" })
  .validator(ops.markInput)
  .handler(({ data }) => ops.markLine(acting(), data));

export type { Lists };
export const listsQuery = queryOptions({ queryKey: ["lists"], queryFn: () => getLists() });

/** A line's mark as the repo keeps it: how only once got, words trimmed, and none at all with neither. */
function marked(
  marks: Lists["marks"],
  lineId: string,
  input: { state: LineState | null; how: How | null; note: string | null },
  by: string | null,
  at: string
) {
  const { [lineId]: _, ...rest } = marks;
  const note = input.note?.trim() || null;
  if (input.state === null && note === null) return rest;
  const mark: Mark = { lineId, state: input.state, how: input.state === "got" ? input.how : null, note, by, updatedAt: at };
  return { ...rest, [lineId]: mark };
}

/** The lists' saves, through the outbox (src/app/model/outbox.ts): each shows at once, and is sent when it can be. */
export const listsSaves = {
  addSection: save({
    key: "addSection",
    query: listsQuery.queryKey,
    send: (data: { id: string; title: string }, made) => addSection({ data, headers: stamped(made) }),
    apply: (lists: Lists, { id, title }, made) =>
      lists.ownSections.some((s) => s.id === id)
        ? lists
        : { ...lists, ownSections: [...lists.ownSections, { id, title: title.trim(), by: made.by, createdAt: made.at }] },
  }),
  renameSection: save({
    key: "renameSection",
    query: listsQuery.queryKey,
    send: (data: { id: string; title: string }, made) => renameSection({ data, headers: stamped(made) }),
    apply: (lists: Lists, { id, title }) => ({ ...lists, ownSections: lists.ownSections.map((s) => (s.id === id ? { ...s, title: title.trim() } : s)) }),
  }),
  deleteSection: save({
    key: "deleteSection",
    query: listsQuery.queryKey,
    send: (data: { id: string }, made) => deleteSection({ data, headers: stamped(made) }),
    apply: (lists: Lists, { id }) => {
      const gone = new Set(lists.ownLines.filter((l) => l.section === id).map((l) => l.id));
      return {
        ownSections: lists.ownSections.filter((s) => s.id !== id),
        ownLines: lists.ownLines.filter((l) => !gone.has(l.id)),
        marks: Object.fromEntries(Object.entries(lists.marks).filter(([lineId]) => !gone.has(lineId))),
      };
    },
  }),
  addLine: save({
    key: "addLine",
    query: listsQuery.queryKey,
    send: (data: { id: string; listId: string; title: string; section: string | null }, made) => addLine({ data, headers: stamped(made) }),
    apply: (lists: Lists, { id, listId, title, section }, made) =>
      lists.ownLines.some((l) => l.id === id)
        ? lists
        : { ...lists, ownLines: [...lists.ownLines, { id, listId, title: title.trim(), section, by: made.by, createdAt: made.at }] },
  }),
  changeLine: save({
    key: "changeLine",
    query: listsQuery.queryKey,
    send: (data: { id: string; title: string; section: string | null }, made) => changeLine({ data, headers: stamped(made) }),
    apply: (lists: Lists, { id, title, section }) => ({
      ...lists,
      ownLines: lists.ownLines.map((l) => (l.id === id ? { ...l, title: title.trim(), section } : l)),
    }),
  }),
  deleteLine: save({
    key: "deleteLine",
    query: listsQuery.queryKey,
    send: (data: { id: string }, made) => deleteLine({ data, headers: stamped(made) }),
    apply: (lists: Lists, { id }) => {
      const { [id]: _, ...marks } = lists.marks;
      return { ...lists, ownLines: lists.ownLines.filter((l) => l.id !== id), marks };
    },
  }),
  markLine: save({
    key: "markLine",
    query: listsQuery.queryKey,
    send: (data: { lineId: string; state: LineState | null; how: How | null; note: string | null }, made) => markLine({ data, headers: stamped(made) }),
    apply: (lists: Lists, input, made) => ({ ...lists, marks: marked(lists.marks, input.lineId, input, made.by, made.at) }),
  }),
};

export const useListsQuery = queryHook(listsQuery);
