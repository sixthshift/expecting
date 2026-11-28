import { PillarLayout } from "../../../../app/components/layout/PillarLayout";
import { Overview } from "../../components/overview/Overview";
import { PlannerRail } from "./PlannerRail";

/** The Planner's overview on a desktop: its parts two across, the Planner's places down the rail. */
export function PlannerDesktop() {
  return (
    <PillarLayout rail={<PlannerRail />} title="Planner" lead="What to do and what to ask, so nothing sneaks up on you.">
      <Overview />
    </PillarLayout>
  );
}
