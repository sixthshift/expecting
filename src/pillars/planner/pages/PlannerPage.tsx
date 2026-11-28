import { useLayout } from "../../../app/hooks/useLayout";
import { PlannerPageProvider } from "../contexts/PlannerPageContext";
import { PlannerDesktop } from "../desktop/components/PlannerDesktop";
import { PlannerMobile } from "../mobile/components/PlannerMobile";

/**
 * The Planner, at `/planner`: its overview, how the admin stands (To do,
 * the appointments, what's to get, the run-up), each part leading to its
 * own place. The plan is worked out once, in `PlannerPageProvider`; each
 * part reads it. A desktop has the Planner's places down its rail, a phone
 * as tabs. While something has happened, the route draws `QuietPlannerPage`
 * instead (`worlds`), in its own context.
 */
export function PlannerPage() {
  return <PlannerPageProvider>{useLayout() === "desktop" ? <PlannerDesktop /> : <PlannerMobile />}</PlannerPageProvider>;
}
