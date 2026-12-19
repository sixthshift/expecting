import { PillarLayout } from "../../../../../app/components/layout/PillarLayout";
import { BAG } from "../../../../../lib/planner/lists/builtIn";
import { ListHeading } from "../components/heading/ListHeading";
import { Sections } from "../components/sections/Sections";
import { ListPageProvider } from "../contexts/ListPageContext";

/**
 * The hospital bag, It's time's (docs/product/its-time.md): packed ahead, by
 * section, its last things ticked off on It's time on the night. Drawn as the
 * shopping is, with the bag's own words ("Packed"). While something has
 * happened, it's put away: the route draws its quiet world (`putAway`).
 */
export function BagPage() {
  return (
    <ListPageProvider listId={BAG}>
      <PillarLayout width="full" className="gap-6" back={{ to: "/its-time", label: "It's time" }}>
        <ListHeading />
        <Sections />
      </PillarLayout>
    </ListPageProvider>
  );
}
