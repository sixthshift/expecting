import { expect, test } from "vitest";
import type { Task } from "../../../src/content/schema";
import type { ISODate } from "../../../src/lib/dates";
import { buildChecklist } from "../../../src/lib/planner/checklist";

const builtIn: Task[] = [
  { id: "b", title: "B", opens: 1, due: 32, deadline: null, deadlineFrom: null, who: "together", when: {}, keeps: null, itemId: "x", origin: "built-in" },
  { id: "a", title: "A", opens: 1, due: 6, deadline: null, deadlineFrom: null, who: "together", when: {}, keeps: null, itemId: "y", origin: "built-in" },
];

const own = [{ id: "o", title: "Own", dueOn: "2026-10-15" as ISODate, createdAt: "2026-10-27T00:00:00Z" }];

test("built-in and own tasks are merged in due order", () => {
  expect(buildChecklist(builtIn, own, "2027-03-01").map((t) => t.id)).toEqual(["a", "o", "b"]);
});

test("an own task is due in the week its day falls in, by the due date, and keeps its day", () => {
  expect(buildChecklist([], own, "2027-03-01")[0]).toMatchObject({ due: 20, dueOn: "2026-10-15" });
  // The due date moves a week later: the day stays, and falls a week earlier in the pregnancy.
  expect(buildChecklist([], own, "2027-03-08")[0]).toMatchObject({ due: 19, dueOn: "2026-10-15" });
});
