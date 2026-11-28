import { describe, expect, test } from "vitest";
import type { Item, Task } from "../../../src/content/schema";
import { isTracked, startsTracked, toTrack, trackedTasks } from "../../../src/lib/planner/tracking";
import { item as fixture } from "../library/fixtures";

const item = (id: string, over: Partial<Item> = {}): Item => ({ ...fixture(id, 1, "tests"), to: 42, ...over }) as Item;

function task(id: string, itemId: string | null, over: Partial<Task> = {}): Task {
  return { id, title: id, opens: 10, due: 20, deadline: null, deadlineFrom: null, who: "together", when: {}, keeps: null, itemId, origin: "built-in", ...over };
}

const at = "2026-11-01T00:00:00.000Z";

describe("whether an entry is tracked", () => {
  test("a core entry's and an extra's start tracked; any other's doesn't", () => {
    expect(startsTracked(item("a", { core: true }))).toBe(true);
    expect(startsTracked(item("b", { extra: "babymoon" }))).toBe(true);
    expect(startsTracked(item("c"))).toBe(false);
  });

  test("the latest decision stands, either way", () => {
    expect(isTracked(item("a", { core: true }), { a: { tracked: false, by: null, at } })).toBe(false);
    expect(isTracked(item("c"), { c: { tracked: true, by: null, at } })).toBe(true);
  });
});

describe("trackedTasks", () => {
  const items = [item("core", { core: true }), item("other")];
  const tasks = [task("a", "core"), task("b", "core"), task("c", "other"), task("own", null, { origin: "own" })];

  test("a tracked entry's tasks and your own; an untracked entry's left off", () => {
    expect(trackedTasks(tasks, items, {}, {}).map((t) => t.id)).toEqual(["a", "b", "own"]);
    expect(trackedTasks(tasks, items, { other: { tracked: true, by: null, at } }, {}).map((t) => t.id)).toEqual(["a", "b", "c", "own"]);
    expect(trackedTasks(tasks, items, { core: { tracked: false, by: null, at } }, {}).map((t) => t.id)).toEqual(["own"]);
  });

  test("one said not for us is off, the rest of its entry kept", () => {
    expect(trackedTasks(tasks, items, {}, { a: { by: null, at } }).map((t) => t.id)).toEqual(["b", "own"]);
  });

  test("a task whose entry isn't shown (an answer, an extra off) isn't on it", () => {
    expect(trackedTasks([task("x", "gone")], items, {}, {})).toEqual([]);
  });
});

describe("toTrack", () => {
  const items = [item("core", { core: true }), item("soon"), item("later"), item("gone"), item("stopped", { core: true }), item("none")];
  const tasks = [
    task("a", "core"),
    task("s", "soon", { opens: 18, due: 24 }),
    task("l", "later", { opens: 30, due: 34 }),
    task("g", "gone", { opens: 6, due: 10 }),
    task("t", "stopped", { opens: 6, due: 10 }),
  ];
  const tracking = { stopped: { tracked: false, by: "p1", at } };

  test("worth a look now while open or about to be; later while still ahead; past ones left out; stopped apart", () => {
    const shown = toTrack(tasks, items, tracking, 15);
    expect(shown.now.map((e) => e.item.id)).toEqual(["soon"]);
    expect(shown.later.map((e) => e.item.id)).toEqual(["later"]);
    expect(shown.stopped.map((e) => e.item.id)).toEqual(["stopped"]);
    expect(shown.stopped[0]!.stopped?.by).toBe("p1");
    expect(shown.stopped[0]!.until).toBeNull();
  });

  test("a deadline still ahead keeps one worth a look", () => {
    const late = [task("g", "gone", { opens: 6, due: 10, deadline: 16 })];
    expect(toTrack(late, items, {}, 15).now.map((e) => e.item.id)).toEqual(["gone"]);
  });

  test("with no due date, every one still to track is later", () => {
    expect(toTrack(tasks, items, tracking, null).later.map((e) => e.item.id)).toEqual(["gone", "soon", "later"]);
  });
});
