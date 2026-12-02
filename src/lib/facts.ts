// What your answers become: the facts, the questions Home
// asks again, and a task's deadline counted back from a date it gave. Pure,
// tested apart from the screen.

import { ASKS, type Ask, applies, cleanFacts, type FactQuestion, type Facts, factKey, isAnswer, UNSURE } from "../app/features/settings/model/facts";
import type { Item, Task } from "../content/schema";
import { addDays, dayOf, type ISODate } from "./dates";
import type { Role } from "./people";
import { positionOn, WEEKS, type Week } from "./timeline";

/** One answer as the app reads it: null when skipped or cleared. */
export type Answer = { question: string; about: Role | null; value: string | null; answeredBy: string | null; answeredAt: string };

/** A question answered `unsure` comes back this many weeks later, not every week. */
const ASK_AGAIN_AFTER = 4;

function keyOf(a: Pick<Answer, "question" | "about">): string {
  return factKey(a.question, a.about);
}

/** The latest answer to each question, by fact key. */
export function latestByKey(answers: readonly Answer[]): Record<string, Answer> {
  return Object.fromEntries(answers.map((a) => [keyOf(a), a]));
}

/** What you've said: each latest answer that is still an answer. */
export function factsOf(answers: readonly Answer[]): Facts {
  return cleanFacts(Object.fromEntries(answers.filter((a) => a.value !== null).map((a) => [keyOf(a), a.value!])));
}

/** Whether a question is asked of you at all: its own `when`, on what has been said so far. */
export function isAsked(a: Ask, facts: Facts): boolean {
  return applies(a.question.when, facts, a.about);
}

/** Every question you're asked, in order. */
export function asksFor(facts: Facts): Ask[] {
  return ASKS.filter((a) => isAsked(a, facts));
}

function isDefinite(q: FactQuestion, value: string | null | undefined): boolean {
  return value != null && !(q.type === "choice" && (value === UNSURE || q.askAgain.includes(value)));
}

/** Whether a question has a definite answer, still one of its own: not unknown, skipped, `unsure` or one to ask again. */
export function isSettled(a: Ask, last: Answer | undefined): boolean {
  return last !== undefined && isDefinite(a.question, last.value) && isAnswer(a.key, last.value!);
}

/**
 * The week Home asks a question, or null if it won't: a question with a
 * week, still unknown or `unsure` (or one of its `askAgain` answers). Never answered, or answered (or skipped)
 * before its week, it comes at its week; answered `unsure`, or skipped, since
 * then, ASK_AGAIN_AFTER weeks later, not every week.
 */
export function nextAsked(a: Ask, last: Answer | undefined, dueDate: ISODate): Week | null {
  const { week } = a.question;
  if (week === undefined) return null;
  if (!last) return week;
  if (isSettled(a, last)) return null;
  const answeredIn = positionOn(dayOf(last.answeredAt), dueDate).week;
  return answeredIn < week ? week : answeredIn + ASK_AGAIN_AFTER;
}

/** The questions Home asks: those whose week (nextAsked) has come. */
export function questionsDue({ answers, now, dueDate }: { answers: readonly Answer[]; now: Week; dueDate: ISODate }): Ask[] {
  const latest = latestByKey(answers);
  return asksFor(factsOf(answers)).filter((a) => {
    const at = nextAsked(a, latest[a.key], dueDate);
    return at !== null && now >= at;
  });
}

/**
 * What a question decides: the items it shows or hides (`when`), or one of
 * whose tasks, whose words it changes (`$id` in the body), or whose deadline it
 * counts back from.
 */
export function decides(id: string, items: readonly Item[]): Item[] {
  // A private entry is never named where both of you see it, settings included.
  return items.filter(
    (item) =>
      !item.private &&
      ([item.when, ...item.tasks.map((t) => t.when)].some((when) => Object.keys(when).some((key) => key.split(".")[0] === id)) ||
        item.variables.includes(id) ||
        item.tasks.some((t) => t.deadlineFrom?.fact === id))
  );
}

/**
 * A task with its deadline counted back from a date you gave
 * (`deadlineFrom`): whose date is the task's `who`, the earlier of the two for
 * one you do together. Its best-by and opening weeks move up to meet an
 * earlier deadline. Without the date, or a due date, the written weeks stand.
 */
export function timeTask(task: Task, facts: Facts, dueDate: ISODate | null): Task {
  if (!task.deadlineFrom || !dueDate) return task;
  const { fact, weeks } = task.deadlineFrom;
  const whose: Role[] = task.who === "together" ? ["carrying", "partner"] : [task.who];
  const dates = whose.map((r) => facts[factKey(fact, r)]).filter((d): d is string => d !== undefined) as ISODate[];
  if (dates.length === 0) return task;
  const by = [...dates].sort()[0]!;
  const deadline = Math.max(WEEKS.first, positionOn(addDays(by, -7 * weeks), dueDate).week);
  const due = Math.min(task.due, deadline);
  return { ...task, deadline, due, opens: Math.min(task.opens, due) };
}
