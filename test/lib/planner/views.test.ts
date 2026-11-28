import { describe, expect, test } from "vitest";
import type { Item, Task } from "../../../src/content/schema";
import type { Trackable } from "../../../src/lib/planner/tracking";
import { byTopic, byTracking, byWhen, TOPIC_GROUP, whenFar, whenGroup, whenRange, whenTitle, whenWords, whoseFits } from "../../../src/lib/planner/views";
import { item as fixture } from "../library/fixtures";

const item = (id: string, over: Partial<Item> = {}): Item => ({ ...fixture(id, 1, "money"), to: 42, ...over }) as Item;
function task(id: string, due: number, over: Partial<Task> = {}): Task {
  return { id, title: id, opens: 1, due, deadline: null, deadlineFrom: null, who: "together", when: {}, keeps: null, itemId: "i", origin: "built-in", ...over };
}
const offer = (id: string, due: number, over: Partial<Item> = {}): Trackable => ({
  item: item(id, over),
  tasks: [task(`${id}-t`, due, { itemId: id })],
  until: due,
  opens: 1,
  stopped: null,
});
const ids = (tasks: readonly { id: string }[]) => tasks.map((t) => t.id);

describe("whose", () => {
  test("everyone's is all; mine and theirs are one person's alone, not both of yours", () => {
    const mine = task("m", 20, { who: "partner" });
    const both = task("b", 20);
    expect(whoseFits(both, "everyone", "partner")).toBe(true);
    expect(whoseFits(mine, "mine", "partner")).toBe(true);
    expect(whoseFits(both, "mine", "partner")).toBe(false);
    expect(whoseFits(mine, "theirs", "partner")).toBe(false);
    expect(whoseFits(task("c", 20, { who: "carrying" }), "theirs", "partner")).toBe(true);
  });
});

describe("when", () => {
  test("behind lately, then the week it's best done by (a sooner deadline first), and missed long ago", () => {
    expect(whenGroup({ due: 20, deadline: null }, 23)).toBe("behind");
    expect(whenGroup({ due: 12, deadline: null }, 23)).toBe("earlier");
    expect(whenGroup({ due: 12, deadline: 20 }, 23)).toBe("behind");
    expect(whenGroup({ due: 23, deadline: null }, 23)).toBe(23);
    expect(whenGroup({ due: 30, deadline: 25 }, 23)).toBe(25);
    expect(whenGroup({ due: 41, deadline: null }, 23)).toBe(41);
  });

  test("each week named, far ones folded on a phone", () => {
    expect([null, 23, 24, 31].map((w) => whenTitle(w, 23))).toEqual(["Behind", "This week", "Week 24", "Week 31"]);
    expect([23, 24, 25].map((w) => whenRange(w, 23))).toEqual(["week 23", "next week", null]);
    expect(whenFar(29, 23)).toBe(false);
    expect(whenFar(30, 23)).toBe(true);
    expect(whenFar(null, 23)).toBe(false);
  });

  test("said in a few words, a warning only when it matters", () => {
    expect(whenWords(task("a", 20), 23)).toEqual({ text: "was week 20", tone: "late" });
    expect(whenWords(task("a", 22, { deadline: 25 }), 23)).toEqual({ text: "deadline week 25", tone: "deadline" });
    expect(whenWords(task("a", 20, { deadline: 22 }), 23)).toEqual({ text: "deadline was week 22", tone: "late" });
    expect(whenWords(task("a", 34, { opens: 30 }), 23)).toEqual({ text: "weeks 30–34", tone: null });
    expect(whenWords(task("a", 23), 23)).toEqual({ text: "this week", tone: null });
    expect(whenWords(task("a", 30), null)).toEqual({ text: "by week 30", tone: null });
  });

  test("open tasks in their groups by when, what you could add at its time, done apart", () => {
    const tasks = [task("late", 21), task("soon", 28), task("now", 24), task("old", 10), task("ticked", 24)];
    const shown = byWhen(tasks, { ticked: "x" }, [offer("tour", 32), offer("card", 25)], 23, "everyone", "partner");
    expect(shown.groups.map((g) => [g.key, ids(g.tasks), g.offers.map((o) => o.item.id)])).toEqual([
      ["behind", ["late"], []],
      ["week-24", ["now"], []],
      ["week-25", [], ["card"]],
      ["week-28", ["soon"], []],
      ["week-32", [], ["tour"]],
    ]);
    expect(ids(shown.earlier)).toEqual(["old"]);
    expect(ids(shown.done)).toEqual(["ticked"]);
  });

  test("what you could add only shows what's for whose is shown", () => {
    const theirs = offer("colostrum", 30);
    theirs.tasks[0]!.who = "carrying";
    expect(byWhen([], {}, [theirs], 23, "mine", "partner").groups).toEqual([]);
  });
});

describe("topic", () => {
  test("every one of the Library's topics has a group", () => {
    expect(Object.values(TOPIC_GROUP).every(Boolean)).toBe(true);
  });

  test("tasks in their entry's group, with how many behind and done; your own apart", () => {
    const items = [item("plp", { topic: "money" }), item("gtt", { topic: "tests" })];
    const tasks = [
      task("claim", 30, { itemId: "plp" }),
      task("test", 20, { itemId: "plp" }),
      task("book", 21, { itemId: "gtt" }),
      task("own", 25, { itemId: null, origin: "own" }),
    ];
    const shown = byTopic(tasks, items, { test: "x" }, [offer("tour", 32, { topic: "care" })], 23, "everyone", "partner");
    expect(shown.groups.map((g) => [g.key, ids(g.tasks), g.behind, g.done, g.offers.length])).toEqual([
      ["money", ["claim"], 0, 1, 0],
      ["care", ["book"], 1, 0, 1],
    ]);
    expect(ids(shown.own)).toEqual(["own"]);
  });
});

describe("tracking", () => {
  test("a card for each entry on To do, soonest first, with why, its skipped apart; all done last", () => {
    const items = [item("plp", { core: true }), item("shower", { extra: "baby-shower" }), item("tour"), item("done", { core: true })];
    const tasks = [
      task("claim", 30, { itemId: "plp" }),
      task("host", 26, { itemId: "shower" }),
      task("invites", 30, { itemId: "shower" }),
      task("tour-t", 32, { itemId: "tour" }),
      task("d", 20, { itemId: "done" }),
    ];
    const at = "2026-11-01T00:00:00.000Z";
    const shown = byTracking(
      tasks,
      items,
      { tour: { tracked: true, by: null, at } },
      { invites: { by: null, at } },
      { d: at },
      { now: [], later: [], stopped: [] },
      23,
      "everyone",
      "partner"
    );
    expect(shown.on.map((c) => [c.item.id, c.because, ids(c.tasks), ids(c.skipped), c.next])).toEqual([
      ["shower", "extra", ["host"], ["invites"], 26],
      ["plp", "core", ["claim"], [], 30],
      ["tour", "added", ["tour-t"], [], 32],
      ["done", "core", ["d"], [], null],
    ]);
  });
});
