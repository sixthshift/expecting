import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const where = vi.hoisted(() => ({ week: 4 as number | null, now: 30 as number | null, navigate: vi.fn(), failed: false }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => where.navigate }));
vi.mock("../../../src/pillars/home/contexts/HomePageContext", () => ({ useHomePage: () => ({ week: where.week, now: where.now }) }));
// What draws it needs a graphics chip; what it says is all the page reads.
vi.mock("../../../src/pillars/home/features/baby/hooks/useBaby", () => ({
  useBaby: () => ({ shown: !where.failed, failed: where.failed, passing: 30, placenta: 1 }),
}));

const { Baby } = await import("../../../src/pillars/home/features/baby/components/Baby");

function swipe(week: number, by: number) {
  where.week = week;
  const { container } = render(<Baby />);
  const baby = container.firstElementChild as HTMLElement;
  baby.setPointerCapture = () => undefined;
  fireEvent.pointerDown(baby, { clientX: 200, pointerId: 1 });
  fireEvent.pointerUp(baby, { clientX: 200 + by, pointerId: 1 });
  const went = where.navigate.mock.calls.at(-1)?.[0]?.search;
  return went;
}

afterEach(() => {
  cleanup();
  where.navigate.mockClear();
  where.failed = false;
});

describe("the baby", () => {
  it("a swipe left is the next week, right the one before", () => {
    expect(swipe(30, -80)).toEqual({ at: 31 });
    cleanup();
    expect(swipe(30, 80)).toEqual({ at: 29 });
  });

  it("back to this week is plain /, the address you'd share", () => {
    expect(swipe(31, 80)).toEqual({});
  });

  it("a nudge isn't a swipe, and there's no week past either end", () => {
    swipe(30, 12);
    cleanup();
    swipe(1, 80);
    cleanup();
    swipe(42, -80);
    expect(where.navigate).not.toHaveBeenCalled();
  });

  it("counts the weeks it's growing through, and stops at the one asked for", () => {
    where.week = 33;
    expect(render(<Baby />).container.textContent).toBe("Week 30");
    cleanup();
    where.week = 30;
    expect(render(<Baby />).container.textContent).toBe("");
  });

  it("isn't there where it can't be drawn, or before there's a week", () => {
    where.failed = true;
    where.week = 30;
    expect(render(<Baby />).container.innerHTML).toBe("");
    cleanup();
    where.week = null;
    expect(render(<Baby />).container.innerHTML).toBe("");
  });
});
