import { expect, test } from "vitest";
import { EXTRAS } from "../../src/app/features/settings/model/extras";
import type { Task } from "../../src/content/schema";
import { type Choice, extraAdds, extraAddsLine, extrasOn, extraTaskWhen, extraToOffer, inExtras } from "../../src/lib/extras";

const choice = (id: string, on: boolean): Choice => ({ id, on, changedBy: null, changedAt: "2026-10-01T00:00:00.000Z" });

test("an extra nobody has chosen is off, and so is one turned off or no longer in the file", () => {
  const on = extrasOn([choice("baby-shower", true), choice("babymoon", false), choice("pony-rides", true)]);
  expect([...on]).toEqual(["baby-shower"]);
});

test("something in no extra is always shown; in one, only while it's on", () => {
  const on = new Set(["baby-shower"]);
  expect(inExtras(null, on)).toBe(true);
  expect(inExtras("baby-shower", on)).toBe(true);
  expect(inExtras("babymoon", on)).toBe(false);
});

test("Home offers the first undecided extra whose week has come, and not before", () => {
  const first = [...EXTRAS].sort((a, b) => a.offer - b.offer)[0]!;
  expect(extraToOffer([], first.offer - 1)).toBeUndefined();
  expect(extraToOffer([], first.offer)?.id).toBe(first.id);
  // Turned on or turned down, it isn't offered again.
  expect(extraToOffer([choice(first.id, false)], first.offer)).toBeUndefined();
  expect(extraToOffer([], 42)).toBeDefined();
  expect(
    extraToOffer(
      EXTRAS.map((e) => choice(e.id, true)),
      42
    )
  ).toBeUndefined();
});

const fresh = { on: false, now: null, ticks: {}, skips: {} };

test("what an extra adds is its entries, their to-dos and their lines, as your answers fit", () => {
  const budget = extraAdds("baby-budget", {});
  expect(budget.reads.map((i) => i.id)).toEqual(["baby-budget"]);
  expect(budget.tasks.map((t) => t.id)).toEqual(["draft-baby-budget", "baby-gear-list-and-budget"]);
  expect(extraAddsLine(extraAdds("freezer-meals", {}), fresh)?.text).toBe("Adds 2 to-dos and 7 things to get");
  // Its reads only when that's all it adds.
  expect(extraAddsLine(extraAdds("food-safety", {}), fresh)?.text).toBe("Adds 3 reads");
  expect(extraAddsLine(extraAdds("pony-rides", {}), fresh)).toBeNull();
});

test("off, the line says when the first to-do opens, or how many would arrive past due", () => {
  const budget = extraAdds("baby-budget", {});
  expect(extraAddsLine(budget, fresh)).toEqual({ text: "Adds 2 to-dos", note: null, late: false });
  expect(extraAddsLine(budget, { ...fresh, now: 7 })).toEqual({ text: "Adds 2 to-dos", note: "the first in 3 weeks", late: false });
  expect(extraAddsLine(budget, { ...fresh, now: 12 })?.note).toBeNull();
  expect(extraAddsLine(budget, { ...fresh, now: 20 })).toEqual({ text: "Adds 2 to-dos", note: "1 already past due", late: true });
  expect(extraAddsLine(budget, { ...fresh, now: 30 })?.note).toBe("all already past due");
});

test("on, the line is how its to-dos stand; one not for us isn't counted", () => {
  const budget = extraAdds("baby-budget", {});
  const on = { ...fresh, on: true, now: 20 };
  expect(extraAddsLine(budget, { ...on, ticks: { "draft-baby-budget": "x" } })).toEqual({ text: "1 of 2 to-dos done", note: null, late: false });
  expect(extraAddsLine(budget, on)).toEqual({ text: "0 of 2 to-dos done", note: "1 past due", late: true });
  expect(extraAddsLine(budget, { ...on, skips: { "draft-baby-budget": {} } })?.text).toBe("0 of 1 to-dos done");
});

test("a to-do's when is from this week", () => {
  const [draft, list] = extraAdds("baby-budget", {}).tasks as [Task, Task];
  expect(extraTaskWhen(list, null, false).text).toBe("weeks 16–24");
  expect(extraTaskWhen(list, 12, false).text).toBe("weeks 16–24, opens in 4 weeks");
  expect(extraTaskWhen(list, 18, false).text).toBe("by week 24, in 6 weeks");
  expect(extraTaskWhen(draft, 20, false)).toEqual({ text: "was due week 16", late: true });
  expect(extraTaskWhen(draft, 20, true)).toEqual({ text: "done", late: false });
});

test("every extra adds something, so its switch has something to say", () => {
  for (const e of EXTRAS) expect(extraAdds(e.id, {}).reads.length, e.id).toBeGreaterThan(0);
});
