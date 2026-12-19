import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Line, Task } from "../../../../../src/content/schema";
import type { ListPage } from "../../../../../src/pillars/planner/features/lists/contexts/ListPageContext";

// One list's context: how it's summed up, and what a line's task says under
// it (done, best by and soon, or nothing).
const line = (id: string, taskId: string | null): Line => ({ id, title: id, listId: "shopping", section: null, when: {}, taskId, itemId: null, origin: "own" });
let ticks: Record<string, unknown> = {};
let now: number | null = 28;
const lines = [line("seat", "fit-car-seat"), line("mirror", "buy-mirror"), line("shade", null)];
const tasks = [
  { id: "fit-car-seat", due: 30 },
  { id: "buy-mirror", due: 36 },
] as Task[];
vi.mock("../../../../../src/pillars/planner/features/lists/hooks/useLines", async () => {
  const { listsOf } = await import("../../../../../src/lib/planner/lists/summaries");
  return { useListSummary: (id: string) => listsOf(lines, {}).find((l) => l.id === id) };
});
vi.mock("../../../../../src/pillars/planner/features/tasks/hooks/useTasks", () => ({ useTasks: () => tasks }));
vi.mock("../../../../../src/api/rpc/checklist", () => ({ useChecklistQuery: () => ({ data: ticks }) }));
vi.mock("../../../../../src/api/rpc/settings", () => ({ useNow: () => now }));

const { ListPageProvider, useListPage } = await import("../../../../../src/pillars/planner/features/lists/contexts/ListPageContext");

let seen: ListPage;
function Probe() {
  seen = useListPage();
  return null;
}
const page = (listId: string) =>
  render(
    <ListPageProvider listId={listId}>
      <Probe />
    </ListPageProvider>
  );

beforeEach(() => {
  ticks = {};
  now = 28;
});
afterEach(cleanup);

describe("ListPageProvider", () => {
  it("the shopping, summed up, nothing got yet", () => {
    page("shopping");
    expect(seen.summary).toMatchObject({ id: "shopping", title: "Shopping", left: 3, got: 0, total: 3 });
    expect(seen.leftOnly).toBe(false);
  });

  it("a list with nothing on it for you yet is still there, with nothing on it", () => {
    page("bag");
    expect(seen.summary).toMatchObject({ id: "bag", title: "The bag", left: 0, total: 0, next: [] });
  });

  it("a line's task: best by its week, a warning within two weeks of it", () => {
    page("shopping");
    expect(seen.taskOf(lines[0]!)).toEqual({ label: "by week 30", soon: true, done: false });
    expect(seen.taskOf(lines[1]!)).toEqual({ label: "by week 36", soon: false, done: false });
    expect(seen.taskOf(lines[2]!)).toBeNull();
  });

  it("a task ticked in To do says so; without a due date, nothing is soon", () => {
    ticks = { "fit-car-seat": { by: null, at: "2026-10-30T00:00:00.000Z" } };
    now = null;
    page("shopping");
    expect(seen.taskOf(lines[0]!)).toEqual({ label: "done in To do", soon: false, done: true });
    expect(seen.taskOf(lines[1]!)?.soon).toBe(false);
  });
});
