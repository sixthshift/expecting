import { PillarLayout } from "../../../../../app/components/layout/PillarLayout";
import { SHOPPING } from "../../../../../lib/planner/lists/builtIn";
import { PlannerTabs } from "../../../components/PlannerTabs";
import { PlannerRail } from "../../../desktop/components/PlannerRail";
import { ListHeading } from "../components/heading/ListHeading";
import { Sections } from "../components/sections/Sections";
import { ListPageProvider } from "../contexts/ListPageContext";

/**
 * The shopping: everything to get, one list over the months. Where it's up
 * to, then its sections as cards (flowing down two columns on a desktop),
 * each line with its tick, what's left first, and a line of your own added to
 * any of them. Your own sections after the built-in ones. "Just what's left"
 * hides the got, for the shop. What the page works out once is
 * `ListPageProvider`; each part reads it. While something has happened, it's
 * put away: the route draws its quiet world (`putAway`).
 */
export function ShoppingPage() {
  return (
    <ListPageProvider listId={SHOPPING}>
      <PillarLayout
        rail={<PlannerRail />}
        tabs={{ title: "Planner", nav: <PlannerTabs /> }}
        width="full"
        className="gap-6"
        back={{ to: "/planner", label: "Planner" }}
      >
        <ListHeading />
        <Sections />
      </PillarLayout>
    </ListPageProvider>
  );
}
