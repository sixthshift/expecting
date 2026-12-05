// Taking back something kept: how an assistant puts right what it got wrong
// (the wrong day, kept twice) by removing it and keeping it again, and how an
// appointment is cancelled. Anything either of you kept from the Journal or
// the Planner, but never the other's feeling, and never a photo or a paper,
// which only the app adds and takes away. Through the same operations as the
// app (src/server/ops/), and answers with what it was, so it can be kept
// again as it should be.

import { z } from "zod";
import { deleteAppointment } from "../../../server/ops/appointments";
import { deleteOwnTask } from "../../../server/ops/checklist";
import { deleteAppetite, deleteEntry, deleteFeeling, firstKey, unmarkFirst } from "../../../server/ops/journal";
import { deleteLine } from "../../../server/ops/lists";
import { deleteQuestion } from "../../../server/ops/questions";
import { answer, refuse, type Tools } from "../answer";

const WHAT = ["note", "letter", "movement", "sick", "craving", "off", "feeling", "first", "question", "appointment", "task", "line"] as const;
type What = (typeof WHAT)[number];

export function removeTools({ act, keep }: Tools) {
  keep(
    "remove",
    {
      title: "Remove something kept",
      description:
        "Take back something kept, by its kind and id (from journal, questions, appointments, tasks or lists): a note or letter, a movement, sickness, a craving or something gone off, your own feeling, a first (its id is its key), a question, an appointment (cancelled), a task of your own, or a line of your own. To put right what was kept wrong, remove it and keep it again. Only when asked, or to undo your own mistake; say what you removed. Photos and papers are removed in the app.",
      inputSchema: { what: z.enum(WHAT), id: z.string().min(1).max(200) },
    },
    ({ what, id }) => {
      const was = removed(what, id);
      if (was === null) {
        if (what === "task") return refuse(`No task of your own ${id}: a built-in task can't be removed, only ticked.`);
        if (what === "line") return refuse(`No line of your own ${id}: a built-in line can't be removed; mark it not needed.`);
        return refuse(`No ${what} ${id}.`);
      }
      return answer({ removed: what, was });
    },
    true
  );

  /** Take `id` away as `what`: what it was, as Claude can keep it again; null when there's no such thing. */
  function removed(what: What, id: string): Record<string, unknown> | null {
    const a = act();
    switch (what) {
      case "note":
      case "letter":
      case "movement": {
        const e = deleteEntry(a, id, what);
        return e && { day: e.day, time: e.time, text: e.body };
      }
      case "sick":
      case "craving":
      case "off": {
        const e = deleteAppetite(a, id, what);
        return e && { day: e.day, time: e.time, how: e.how, what: e.what, note: e.note };
      }
      case "feeling": {
        const f = deleteFeeling(a, id);
        return f && { day: f.day, time: f.time, step: f.step, words: f.words, note: f.note };
      }
      case "first": {
        const key = firstKey.safeParse(id);
        const mark = key.success ? unmarkFirst(a, key.data) : null;
        return mark && { first: id, day: mark.day };
      }
      case "question": {
        const q = deleteQuestion(a, id);
        return q && { text: q.text, entry: q.itemId, asked: q.askedAt, answer: q.answer };
      }
      case "appointment": {
        const x = deleteAppointment(a, id);
        return x && { title: x.title, day: x.day, time: x.time, place: x.place, notes: x.notes };
      }
      case "task": {
        const t = deleteOwnTask(a, id);
        return t && { title: t.title, dueBy: t.dueOn };
      }
      case "line": {
        const l = deleteLine(a, id);
        return l && { list: l.listId, title: l.title, section: l.section };
      }
    }
  }
}
