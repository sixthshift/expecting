import { createRoute, lazyRouteComponent } from "@tanstack/react-router";
import { z } from "zod";
import { worlds } from "../../../app/features/quiet/worlds";
import { TODO_VIEWS, WHOSE } from "../../../lib/planner/views";
import { planner } from "./planner";

/** To do's search: the way it's looked at (`topic`, `tracking`; when has none) and whose (`mine`, `theirs`; everyone's has none). Anything unknown is dropped. */
const todoSearch = z.object({
  view: z.enum(TODO_VIEWS).optional().catch(undefined),
  whose: z.enum(WHOSE).optional().catch(undefined),
});

/** `/planner/todo`: what you track, in a view, and what you could add. While something has happened, the quiet Planner, which puts To do aside. */
export const todo = createRoute({
  getParentRoute: () => planner,
  path: "todo",
  validateSearch: todoSearch,
  component: worlds(
    lazyRouteComponent(() => import("../pages/ToDoPage"), "ToDoPage"),
    lazyRouteComponent(() => import("../quiet/pages/QuietPlannerPage"), "QuietPlannerPage")
  ),
});
