import { createRoute, lazyRouteComponent } from "@tanstack/react-router";
import { putAway } from "../../../../../app/features/quiet/putAway";
import { worlds } from "../../../../../app/features/quiet/worlds";
import { planner } from "../../../routes/planner";

/** `/planner/shopping`: everything to get, by section, ticked off together wherever you are. */
export const shopping = createRoute({
  getParentRoute: () => planner,
  path: "shopping",
  component: worlds(
    lazyRouteComponent(() => import("../pages/ShoppingPage"), "ShoppingPage"),
    putAway({
      subject: "The shopping",
      back: { to: "/planner", label: "Planner" },
      title: "Shopping",
      lead: "Everything to have at home before the baby comes, ticked off together wherever you are.",
    })
  ),
});
