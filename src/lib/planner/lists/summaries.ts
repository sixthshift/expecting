// The lists there are (the shopping and the bag), each summed up: what's
// left, what's got, and the first few still to get, and where it's up to in
// its own words.

import type { Line } from "../../../content/schema";
import { LISTS, wordsFor } from "./builtIn";
import { counts, isLeft, type Mark } from "./lines";
import { sectionsOf } from "./sections";

/** A list, summed up for its heading and wherever it's glanced at. */
export type ListSummary = {
  id: string;
  title: string;
  /** What it's for. */
  about: string;
  /** Still to get, the arranged among them. */
  left: number;
  /** Arranged: on their way. */
  arranged: number;
  /** Got. */
  got: number;
  /** Every line but the not-needed. */
  total: number;
  /** The first few still to get, in the list's order, for a glance. */
  next: string[];
};

/** How many of what's left a list names at a glance, before "and N more". */
const PREVIEW = 2;

/** The lists there are, each with a line on it, in LISTS' order. Your own sections don't change what's counted: their lines are counted wherever they sit. */
export function listsOf(lines: readonly Line[], marks: Readonly<Record<string, Mark>>): ListSummary[] {
  const count = (id: string) => {
    const { sections } = sectionsOf(id, lines, marks);
    const on = sections.flatMap((s) => s.lines).filter((l) => counts(l, marks[l.id]));
    const left = on.filter((l) => isLeft(marks[l.id]));
    return {
      left: left.length,
      arranged: on.filter((l) => marks[l.id]?.state === "arranged").length,
      got: on.filter((l) => marks[l.id]?.state === "got").length,
      total: on.length,
      next: left.slice(0, PREVIEW).map((l) => l.title),
    };
  };
  return Object.entries(LISTS)
    .filter(([id]) => lines.some((l) => l.listId === id))
    .map(([id, list]): ListSummary => ({ id, title: list.title, about: list.about, ...count(id) }));
}

/** What's left on a list, in its words: "9 to get", "3 still to do". */
export function leftSaying(listId: string, { left, total }: { left: number; total: number }): string {
  if (total === 0) return "Nothing on it yet";
  if (left === 0) return "All sorted";
  return `${left} ${wordsFor(listId).none.toLowerCase()}`;
}

/** Where a list is up to, in a line: "12 of 27 got · 3 on their way". */
export function upToSaying(listId: string, { got, arranged, total }: { got: number; arranged: number; total: number }): string {
  if (total === 0) return "Nothing on it yet";
  const done = `${got} of ${total} ${wordsFor(listId).got.toLowerCase()}`;
  return arranged === 0 ? done : `${done} · ${arranged} on ${arranged === 1 ? "its" : "their"} way`;
}
