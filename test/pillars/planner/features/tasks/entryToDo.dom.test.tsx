import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Checklist } from "../../../../../src/api/rpc/checklist";
import type { Item, Task } from "../../../../../src/content/schema";

// An entry's To do, with the outbox stood in for: not tracked, its tasks
// listed and "Track this"; tracked, each with its tick and "Not for us", one
// said not for us under them to bring back, and "Stop tracking".
const saved: { key: string; input: unknown }[] = [];
let checklist: Checklist;

vi.mock("../../../../../src/api/rpc/checklist", () => ({
  checklistSaves: { setTicked: { key: "setTicked" }, setTracked: { key: "setTracked" }, setSkipped: { key: "setSkipped" } },
  useChecklistQuery: (o?: { select?: (c: Checklist) => unknown }) => ({ data: o?.select ? o.select(checklist) : checklist }),
}));
vi.mock("../../../../../src/api/rpc/people", () => ({
  usePeopleQuery: () => ({ data: { me: { id: "me", name: "Alex", role: "carrying" }, people: [{ id: "sam", name: "Sam", role: "partner" }] } }),
}));
vi.mock("../../../../../src/app/hooks/useSave", () => ({ useSave: (save: { key: string }) => (input: unknown) => saved.push({ key: save.key, input }) }));
vi.mock("@sixthshift/design-system/overlay", () => ({ toast: () => undefined }));
vi.mock("../../../../../src/app/model/feel", () => ({ feelDone: () => undefined }));

const task = (id: string, due: number): Task => ({
  id,
  title: `Do ${id}`,
  opens: 20,
  due,
  deadline: null,
  deadlineFrom: null,
  who: "together",
  when: {},
  keeps: null,
  itemId: "hospital-tour",
  origin: "built-in",
});
const tasks = [task("tour", 32), task("book", 30)];
vi.mock("../../../../../src/pillars/planner/features/tasks/hooks/useTasks", () => ({ useTasksForYou: () => tasks }));

const { EntryToDo } = await import("../../../../../src/pillars/planner/features/tasks/components/track/EntryToDo");
const item = { id: "hospital-tour", title: "The hospital tour", core: false, extra: null } as Item;

beforeEach(() => {
  saved.length = 0;
  checklist = { ticks: {}, tracking: {}, skips: {}, ownTasks: [] };
});
afterEach(cleanup);

describe("EntryToDo", () => {
  it("not tracked: lists its tasks with when, and Add to To do puts them on", () => {
    render(<EntryToDo item={item} />);
    expect(screen.getByText("Not on your To do. Add it and these join it, each in its week.")).toBeTruthy();
    expect(screen.getByText("by week 32")).toBeTruthy();
    expect(screen.queryByRole("checkbox")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Add The hospital tour to your To do" }));
    expect(saved).toEqual([{ key: "setTracked", input: { itemId: "hospital-tour", tracked: true } }]);
  });

  it("tracked: each task with its tick and Not for us; one said not for us is under them, with who, to bring back", () => {
    checklist = { ...checklist, tracking: { "hospital-tour": { tracked: true, by: "me", at: "x" } }, skips: { book: { by: "sam", at: "x" } } };
    render(<EntryToDo item={item} />);
    expect(screen.getByText("On your To do")).toBeTruthy();
    expect(screen.getAllByRole("checkbox").map((c) => c.getAttribute("aria-label") ?? c.textContent)).toHaveLength(1);
    expect(screen.getByText("· Sam said not for us")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Not for us: Do tour" }));
    fireEvent.click(screen.getByRole("button", { name: "Bring back: Do book" }));
    fireEvent.click(screen.getByRole("button", { name: "Take The hospital tour off your To do" }));
    expect(saved).toEqual([
      { key: "setSkipped", input: { taskId: "tour", skipped: true } },
      { key: "setSkipped", input: { taskId: "book", skipped: false } },
      { key: "setTracked", input: { itemId: "hospital-tour", tracked: false } },
    ]);
  });

  it("a core entry is tracked from the start", () => {
    render(<EntryToDo item={{ ...item, core: true }} />);
    expect(screen.getByText("On your To do")).toBeTruthy();
  });
});
