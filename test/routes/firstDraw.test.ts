import { expect, test } from "vitest";
import { LoadingPage } from "../../src/components/loading/Loading";
import { routeTree } from "../../src/routes/tree";

// The server sends the stork, and the browser takes it over before it draws a
// page. `ssr: false` is what makes the router wait for that. Without it, data
// that arrives first (a slow phone) swaps the page in halfway through, and
// React throws the start away: error 418.
test("every page outside the frame, and the frame, takes over the stork before it draws", () => {
  const drawn = (routeTree.children as unknown as { id: string; options: { component?: unknown; ssr?: unknown; pendingComponent?: unknown } }[]).filter(
    (route) => route.options.component
  );
  expect(drawn.length).toBeGreaterThan(1);
  for (const route of drawn)
    expect({ id: route.id, ssr: route.options.ssr, pending: route.options.pendingComponent }).toEqual({ id: route.id, ssr: false, pending: LoadingPage });
});
