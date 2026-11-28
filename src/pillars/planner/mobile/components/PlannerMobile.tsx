import { PillarLayout } from "../../../../app/components/layout/PillarLayout";
import { Overview } from "../../components/overview/Overview";
import { PlannerTabs } from "../../components/PlannerTabs";

/** The Planner's overview on a phone, the first of its tabs (`PlannerTabs`): its parts one under another. */
export function PlannerMobile() {
  return (
    <PillarLayout tabs={{ title: "Planner", nav: <PlannerTabs /> }} title="Planner">
      <Overview />
    </PillarLayout>
  );
}
