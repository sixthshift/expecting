// Questions for appointments: every one is for an appointment still ahead
// when it was kept or moved, and one still open in the same words isn't kept
// twice (src/api/rpc/questions.ts, src/api/mcp/tools/planner.ts).

import { z } from "zod";
import { isBuiltInItemId } from "../../content";
import { AppointmentsRepo } from "../../db/models/appointments/repo";
import { QuestionsRepo } from "../../db/models/questions/repo";
import { todayISO } from "../../lib/dates";
import { type Question, sameWords } from "../../lib/planner/questions";
import { type Act, Refused } from "./act";
import { appointmentsAhead } from "./appointments";

export const questionInput = z
  .object({
    id: z.uuid(),
    text: z.string().trim().min(1).max(1000),
    /** The Library entry it was asked from; a private one is refused before this (src/server/privacy/). */
    itemId: z.string().refine(isBuiltInItemId, "Not an entry").optional(),
    /** The appointment it is for: every question is for one. */
    appointmentId: z.uuid(),
  })
  .strict();

export type QuestionInput = z.input<typeof questionInput>;

/**
 * A question goes to an appointment still ahead when it was kept. One taken
 * away meanwhile (by the other of you, while this phone was offline) isn't
 * refused: the question is kept for none, to be moved (QuestionsRepo.add).
 */
function mayAskAt(act: Act, appointmentId: string): void {
  const appointment = new AppointmentsRepo(act.db).list().find((a) => a.id === appointmentId);
  if (appointment && appointment.day < todayISO(act.at)) throw new Refused("That appointment has been: a question is for one still ahead.");
}

/** Keep a question; the one already open in the same words if there is one. `kept` says which. */
export function addQuestion(act: Act, input: QuestionInput): { question: Question; kept: boolean } {
  const data = questionInput.parse(input);
  const repo = new QuestionsRepo(act.db);
  const same = repo.list().find((q) => q.askedAt === null && sameWords(q.text) === sameWords(data.text));
  if (same) return { question: same, kept: false };
  mayAskAt(act, data.appointmentId);
  return { question: repo.add(data.text, { itemId: data.itemId, by: act.personId, appointmentId: data.appointmentId }, act.at, data.id), kept: true };
}

/** Move a question still to ask to another appointment still ahead. */
export function moveQuestion(act: Act, id: string, appointmentId: string): void {
  const repo = new QuestionsRepo(act.db);
  const question = repo.list().find((q) => q.id === id);
  if (!question) return;
  if (question.askedAt !== null) throw new Refused("That one was asked: keep it again to ask it again.");
  if (!appointmentsAhead(act).some((a) => a.id === appointmentId)) throw new Refused("A question moves to an appointment still ahead.");
  repo.move(id, appointmentId);
}

export function markAsked(act: Act, id: string, answer: string): void {
  new QuestionsRepo(act.db).markAsked(id, z.string().max(5000).parse(answer), act.at);
}

/** Take one away; what it was, or null if it already went. */
export function deleteQuestion(act: Act, id: string): Question | null {
  const repo = new QuestionsRepo(act.db);
  const was = repo.list().find((q) => q.id === id) ?? null;
  if (was) repo.delete(id);
  return was;
}
