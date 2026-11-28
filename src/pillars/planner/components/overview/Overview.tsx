import { OverviewAppointments } from "./OverviewAppointments";
import { OverviewToDo } from "./OverviewToDo";
import { RunUp } from "./RunUp";
import { ToGet } from "./ToGet";

/**
 * The Planner's overview (`/planner`): how the admin stands, a part each,
 * no long lists; each leads to its own place, where the doing is. To do and
 * the appointments first, then what's to get and the run-up. Home is this
 * week across every pillar; this is the whole of the admin. Two across on a
 * desktop, one under another on a phone.
 */
export function Overview() {
  return (
    <div className="flex flex-col gap-10 desktop:grid desktop:grid-cols-2 desktop:items-start desktop:gap-x-10 desktop:gap-y-12">
      <OverviewToDo />
      <OverviewAppointments />
      <ToGet />
      <RunUp />
    </div>
  );
}
