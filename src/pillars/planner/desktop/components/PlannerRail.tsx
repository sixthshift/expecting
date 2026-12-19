import { useLocation } from "@tanstack/react-router";
import { CalendarDays, ChartGantt, LayoutGrid, ListChecks, MessageCircleQuestion, ShoppingBasket } from "lucide-react";
import { Rail, RailLink } from "../../../../app/desktop/components/Rail";
import { SHOPPING } from "../../../../lib/planner/lists/builtIn";
import { useListSummary } from "../../features/lists/hooks/useLines";

/**
 * The Planner's places on a desktop, down the left of each of its pages: the
 * overview, To do, the appointments, the questions (a phone's tabs, `PlannerTabs`), the chart across
 * the weeks, and the shopping, with how many are still to get.
 * Only in the Planner's own world: while something has happened the chart
 * and the shopping are put away, and its one page needs no rail.
 */
export function PlannerRail() {
  const { pathname } = useLocation();
  const left = useListSummary(SHOPPING)?.left ?? 0;
  return (
    <Rail label="Planner">
      <RailLink to="/planner" icon={LayoutGrid} current={pathname === "/planner"}>
        Overview
      </RailLink>
      <RailLink to="/planner/todo" icon={ListChecks} current={pathname === "/planner/todo"}>
        To do
      </RailLink>
      <RailLink to="/planner/appointments" icon={CalendarDays} current={pathname === "/planner/appointments"}>
        Appointments
      </RailLink>
      <RailLink to="/planner/questions" icon={MessageCircleQuestion} current={pathname === "/planner/questions"}>
        Questions
      </RailLink>
      <RailLink to="/planner/weeks" icon={ChartGantt} current={pathname === "/planner/weeks"}>
        Across the weeks
      </RailLink>
      <RailLink to="/planner/shopping" icon={ShoppingBasket} current={pathname === "/planner/shopping"} count={left > 0 ? left : undefined}>
        Shopping
      </RailLink>
    </Rail>
  );
}
