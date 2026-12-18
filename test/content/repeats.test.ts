import { describe, expect, test } from "vitest";
import { dayReads } from "../../src/content";
import { allWeeks } from "../../src/lib/timeline";

// The day by day is read in order, every day, by two parents who remember:
// the week's note (+0), then a read each day (+1 to +6), then the next week's
// note. Nothing in it should be something they've already read
// (content/README.md, "Writing a day's read": new every day).

/** A run of this many words, met again later, is the same thing told twice. */
const RUN = 8;

/** The words of a run that only says who to call: the same few words carry every warning, so those runs don't count. */
const CALLING = /\b(doctor|midwife|midwives|hospital|gp|000|immediately|emergency|contact|call|ring)\b/;

/** Long names, said as one word: naming the college again isn't telling you something twice. */
const NAMES: [RegExp, string][] = [
  [/royal australian and new zealand college of obstetricians and gynaecologists/gi, "ranzcog"],
  [/australian\/new zealand standard/gi, "asnzs"],
];

const words = (markdown: string) =>
  NAMES.reduce((text, [name, short]) => text.replace(name, short), markdown)
    .replace(/^---[\s\S]*?---/, "")
    .replace(/\{%[^%]*%\}/g, "")
    .replace(/^#+ .*$/gm, "")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9 ]+/g, " ")
    .split(/\s+/)
    .filter(Boolean);

/** Every piece of the day by day, in the order it's read: `n20` for week 20's note, `20/3` for 20+3. */
async function inOrder() {
  const pieces: { key: string; words: string[] }[] = [];
  for (const week of allWeeks()) {
    pieces.push({ key: `n${week}`, words: words(await Bun.file(`content/weeks/${week}.md`).text()) });
    for (let day = 1; day <= 6; day++) {
      const file = Bun.file(`content/days/${week}/${day}.md`);
      if (await file.exists()) pieces.push({ key: `${week}/${day}`, words: words(await file.text()) });
    }
  }
  return pieces;
}

describe("the day by day, read in order", () => {
  test(`says nothing twice: no run of ${RUN} words already read, but who to call`, async () => {
    const first = new Map<string, string>();
    const repeats: string[] = [];
    for (const piece of await inOrder()) {
      const own = new Set<string>();
      for (let i = 0; i + RUN <= piece.words.length; i++) {
        const run = piece.words.slice(i, i + RUN).join(" ");
        if (own.has(run)) continue;
        own.add(run);
        if (CALLING.test(run)) continue;
        const earlier = first.get(run);
        if (earlier) repeats.push(`${piece.key} repeats ${earlier}: "${run}"`);
      }
      for (const run of own) if (!first.has(run)) first.set(run, piece.key);
    }
    expect(repeats).toEqual([]);
  });

  test("each entry opened by one read only", () => {
    const opened = new Map<string, string>();
    const twice: string[] = [];
    for (const read of dayReads) {
      for (const id of read.read) {
        const where = `${read.week}/${read.day}`;
        const earlier = opened.get(id);
        if (earlier) twice.push(`${id}: ${earlier} and ${where}`);
        else opened.set(id, where);
      }
    }
    expect(twice).toEqual([]);
  });
});
