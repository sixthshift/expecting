import { OverviewAppointments } from "./OverviewAppointments";
import { OverviewShopping } from "./OverviewShopping";
import { OverviewToDo } from "./OverviewToDo";
import { RunUp } from "./RunUp";

/**
 * The Planner's overview (`/planner`): how the admin stands, a part each,
 * a card each, no long lists; each leads to its own place, where the doing is. To do and
 * the appointments first, then what's to get and the run-up. Home is this
 * week across every pillar; this is the whole of the admin. Two across on a
 * desktop, one under another on a phone.
 */
export function Overview() {
  return (
    <div className="flex flex-col gap-4 desktop:grid desktop:grid-cols-2 desktop:items-start desktop:gap-6">
      <OverviewToDo />
      <OverviewAppointments />
      <OverviewShopping />
      <RunUp />
    </div>
  );
}
