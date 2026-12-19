import { createRoute, lazyRouteComponent } from "@tanstack/react-router";
import { app } from "../../../../routes/app";
import { putAway } from "../../quiet/putAway";
import { worlds } from "../../quiet/worlds";

/** `/its-time/bag`: the hospital bag, packed ahead, its last things ticked off on It's time (docs/product/its-time.md). */
export const bag = createRoute({
  getParentRoute: () => app,
  path: "its-time/bag",
  component: worlds(
    lazyRouteComponent(() => import("../../../../pillars/planner/features/lists/pages/BagPage"), "BagPage"),
    putAway({ subject: "The bag", back: { to: "/its-time", label: "It's time" }, title: "The bag" })
  ),
});
