import { expect, test } from "vitest";
import { builtInItems } from "../../../src/content";
import type { Item, Line } from "../../../src/content/schema";
import { LAST_THING, listOf, takesOwnSections, wordsFor } from "../../../src/lib/planner/lists/builtIn";
import { isLeft, type Mark, tailorLines } from "../../../src/lib/planner/lists/lines";
import { sectionsOf } from "../../../src/lib/planner/lists/sections";
import { leftSaying, listsOf, upToSaying } from "../../../src/lib/planner/lists/summaries";

const line = (id: string, listId: string, section: string | null, fields: Partial<Line> = {}): Line => ({
  id,
  title: id,
  listId,
  section,
  when: {},
  taskId: null,
  itemId: "gear",
  origin: "built-in",
  ...fields,
});

const mark = (lineId: string, state: Mark["state"]): Mark => ({ lineId, state, how: null, note: null, by: null, updatedAt: "2026-11-01T00:00:00.000Z" });

const itemWith = (lines: Line[]) => ({ lines }) as unknown as Item;

test("a line shows while its own when fits, unanswered and unsure hiding nothing", () => {
  const bottles = line("get-bottles", "shopping", "feeding", { when: { feeding: ["formula", "both"] } });
  const cot = line("get-cot", "shopping", "sleep");
  const items = [itemWith([cot, bottles])];
  expect(tailorLines(items, {}, []).map((l) => l.id)).toEqual(["get-cot", "get-bottles"]);
  expect(tailorLines(items, { feeding: "unsure" }, []).map((l) => l.id)).toEqual(["get-cot", "get-bottles"]);
  expect(tailorLines(items, { feeding: "both" }, []).map((l) => l.id)).toEqual(["get-cot", "get-bottles"]);
  expect(tailorLines(items, { feeding: "breast" }, []).map((l) => l.id)).toEqual(["get-cot"]);
});

test("your own lines come after the built-in ones, as lines of no item", () => {
  const own = { id: "o1", listId: "shopping", title: "Bouncer", section: null, by: null, createdAt: "2026-11-01T00:00:00.000Z" };
  const [, mine] = tailorLines([itemWith([line("get-cot", "shopping", "sleep")])], {}, [own]);
  expect(mine).toEqual({ id: "o1", title: "Bouncer", listId: "shopping", section: null, when: {}, taskId: null, itemId: null, origin: "own" });
});

test("still to get is no mark, or arranged", () => {
  expect(isLeft(undefined)).toBe(true);
  expect(isLeft({ ...mark("a", "got"), state: null, note: "newborn size" })).toBe(true);
  expect(isLeft(mark("a", "arranged"))).toBe(true);
  expect(isLeft(mark("a", "got"))).toBe(false);
  expect(isLeft(mark("a", "not-needed"))).toBe(false);
});

test("the lists: each only once it has a line, with where it's up to and the first few left; a line in a section of your own counts", () => {
  const lines = [
    line("a", "shopping", "sleep"),
    line("b", "shopping", "sleep"),
    line("c", "shopping", "pram"),
    line("e", "shopping", "sleep"),
    line("f", "shopping", "clothes"),
    line("g", "shopping", "feeding"),
    line("d", "shopping", "own-1", { origin: "own" }),
  ];
  const marks = { a: mark("a", "got"), b: mark("b", "not-needed"), e: mark("e", "arranged") };
  expect(listsOf(lines, marks)).toEqual([
    {
      id: "shopping",
      title: "Shopping",
      about: listOf("shopping")!.about,
      left: 5,
      arranged: 1,
      got: 1,
      total: 6,
      // In the list's order, by section: sleep, the pram, feeding, clothes.
      next: ["e", "c"],
    },
  ]);
});

test("where a list is up to, in a line", () => {
  expect(upToSaying("shopping", { got: 12, arranged: 3, total: 27 })).toBe("12 of 27 got · 3 on their way");
  expect(upToSaying("shopping", { got: 12, arranged: 1, total: 27 })).toBe("12 of 27 got · 1 on its way");
  expect(upToSaying("bag", { got: 2, arranged: 0, total: 7 })).toBe("2 of 7 packed");
  expect(upToSaying("shopping", { got: 0, arranged: 0, total: 0 })).toBe("Nothing on it yet");
});

test("in a section, what's got sinks below what's left, unless it was ticked during this visit", () => {
  const lines = [line("cot", "shopping", "sleep"), line("mattress", "shopping", "sleep"), line("sheets", "shopping", "sleep")];
  const marks = { cot: mark("cot", "got"), mattress: mark("mattress", "arranged") };
  const [sleep] = sectionsOf("shopping", lines, marks).sections;
  expect(sleep!.lines.map((l) => l.id)).toEqual(["mattress", "sheets", "cot"]);
  expect(sleep!.got).toBe(1);
  expect(sectionsOf("shopping", lines, marks, { stay: new Set(["cot"]) }).sections[0]!.lines.map((l) => l.id)).toEqual(["cot", "mattress", "sheets"]);
});

test("in a section, the ranked first by rank, then the unranked, then the maybes", () => {
  const lines = [
    line("monitor", "shopping", "sleep", { maybe: true }),
    line("bag", "shopping", "sleep"),
    line("sheets", "shopping", "sleep", { rank: 3 }),
    line("bassinet", "shopping", "sleep", { maybe: true, rank: 1 }),
    line("cot", "shopping", "sleep", { rank: 1 }),
  ];
  const [sleep] = sectionsOf("shopping", lines, {}).sections;
  expect(sleep!.lines.map((l) => l.id)).toEqual(["cot", "sheets", "bag", "bassinet", "monitor"]);
});

test("a maybe and a line to skip aren't counted until one of you marks them, and the skips come last", () => {
  const lines = [line("bumpers", "shopping", "sleep", { skip: true }), line("monitor", "shopping", "sleep", { maybe: true }), line("cot", "shopping", "sleep")];
  const [sleep] = sectionsOf("shopping", lines, {}).sections;
  expect(sleep!.lines.map((l) => l.id)).toEqual(["cot", "monitor", "bumpers"]);
  expect(listsOf(lines, {})[0]).toMatchObject({ left: 1, total: 1, next: ["cot"] });
  const marked = { bumpers: mark("bumpers", "got"), monitor: mark("monitor", "arranged") };
  // Taken up, they join the ones it asks for (got, after what's left); ticked during this visit, they keep their place.
  expect(sectionsOf("shopping", lines, marked).sections[0]!.lines.map((l) => l.id)).toEqual(["monitor", "cot", "bumpers"]);
  expect(sectionsOf("shopping", lines, { monitor: mark("monitor", "arranged") }).sections[0]!.lines.map((l) => l.id)).toEqual(["monitor", "cot", "bumpers"]);
  expect(listsOf(lines, marked)[0]).toMatchObject({ left: 2, arranged: 1, got: 1, total: 3 });
});

test("a list's sections in its order, then your own sections (an empty one too), your loose lines under Also, and the not-needed apart", () => {
  const nursery = { id: "own-1", title: "The nursery", by: null, createdAt: "2026-11-01T00:00:00.000Z" };
  const car = { id: "own-2", title: "The car", by: null, createdAt: "2026-11-02T00:00:00.000Z" };
  const lines = [
    line("pram", "shopping", "pram"),
    line("cot", "shopping", "sleep"),
    line("bouncer", "shopping", null, { origin: "own" }),
    line("paint", "shopping", "own-1", { origin: "own" }),
    line("gone", "shopping", "own-9", { origin: "own" }),
    line("bath", "shopping", "bathing"),
    line("rice", "shopping", "freezer"),
    line("other", "bag", "papers"),
  ];
  const { sections, notNeeded } = sectionsOf("shopping", lines, { bath: mark("bath", "not-needed") }, { own: [nursery, car] });
  expect(sections.map((s) => [s.key, s.title, s.own, s.lines.map((l) => l.id)])).toEqual([
    ["sleep", "Sleep", false, ["cot"]],
    ["pram", "The pram", false, ["pram"]],
    ["freezer", "Freezer meals", false, ["rice"]],
    ["own-1", "The nursery", true, ["paint"]],
    ["own-2", "The car", true, []],
    // A line in a section that's gone is kept, under Also.
    [null, "Also", false, ["bouncer", "gone"]],
  ]);
  expect(notNeeded.map((l) => l.id)).toEqual(["bath"]);
});

test("only the shopping takes sections of your own: on the bag, a line in one is under Also", () => {
  const nursery = { id: "own-1", title: "The nursery", by: null, createdAt: "2026-11-01T00:00:00.000Z" };
  expect(takesOwnSections("shopping")).toBe(true);
  expect(takesOwnSections("bag")).toBe(false);
  const { sections } = sectionsOf("bag", [line("a", "bag", "own-1", { origin: "own" })], {}, { own: [nursery] });
  expect(sections.map((s) => [s.key, s.title])).toEqual([[null, "Also"]]);
});

test("what's left, in the list's words", () => {
  expect(leftSaying("shopping", { left: 9, total: 12 })).toBe("9 to get");
  expect(leftSaying("bag", { left: 3, total: 5 })).toBe("3 to pack");
  expect(leftSaying("shopping", { left: 0, total: 12 })).toBe("All sorted");
  expect(leftSaying("shopping", { left: 0, total: 0 })).toBe("Nothing on it yet");
});

test("each list has its words for the states, any other the usual", () => {
  expect(wordsFor("bag").got).toBe("Packed");
  expect(wordsFor("shopping").none).toBe("To get");
  expect(wordsFor("3f1c…").arranged).toBe("Arranged");
});

test("the bag is It's time's: a list of its own, with its last things", () => {
  const bag = builtInItems.find((i) => i.id === "hospital-bag")!;
  const lines = tailorLines([bag], {}, []);
  expect(lines.length).toBeGreaterThan(0);
  expect(lines.every((l) => l.listId === "bag")).toBe(true);
  expect(lines.filter((l) => l.section === LAST_THING).map((l) => l.id)).toEqual(["bag-pillows", "bag-chargers", "bag-snacks", "bag-cash"]);
  expect(listsOf(lines, {}).map((l) => l.id)).toEqual(["bag"]);
});

test("the freezer meals are a section of the shopping, there while the extra is", () => {
  const freezer = builtInItems.find((i) => i.id === "freezer-meals")!;
  expect(freezer.extra).toBe("freezer-meals");
  expect(freezer.lines.length).toBeGreaterThan(0);
  expect(freezer.lines.every((l) => l.listId === "shopping" && l.section === "freezer")).toBe(true);
});
