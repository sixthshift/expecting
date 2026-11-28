import { getRouteApi } from "@tanstack/react-router";
import { useCallback, useMemo } from "react";
import { useChecklistQuery } from "../../../api/rpc/checklist";
import { usePeopleQuery } from "../../../api/rpc/people";
import { byTopic, byTracking, byWhen, type ToDoView, type Whose } from "../../../lib/planner/views";
import { useItems } from "../../library/hooks/useItems";
import { usePlannerPage } from "../contexts/PlannerPageContext";
import { useTasks, useTasksForYou } from "../features/tasks/hooks/useTasks";
import { useToTrack } from "../features/tasks/hooks/useTracking";

const route = getRouteApi("/app/planner/todo");

/** To do's view and whose, from `?view=` and `?whose=`, and the way to change each (the defaults have none). */
export function useToDoView() {
  const { view = "when", whose = "everyone" } = route.useSearch();
  const navigate = route.useNavigate();
  // Where you are on the page stays: the router otherwise scrolls to the top on every navigation.
  const show = useCallback(
    (next: { view?: ToDoView; whose?: Whose }) =>
      navigate({
        search: (s) => {
          const v = next.view ?? s.view ?? "when";
          const w = next.whose ?? s.whose ?? "everyone";
          return { view: v === "when" ? undefined : v, whose: w === "everyone" ? undefined : w };
        },
        resetScroll: false,
      }),
    [navigate]
  );
  return { view, whose, show };
}

/** What the open view draws: To do's tasks placed by when, by topic, or by entry, with what you could add; ticked this visit kept in place. */
export function useToDoViews() {
  const { view, whose } = useToDoView();
  const { now, tickedHere } = usePlannerPage();
  const tasks = useTasks();
  const forYou = useTasksForYou();
  const items = useItems();
  const toTrack = useToTrack();
  const { data: checklist } = useChecklistQuery();
  const { data: people } = usePeopleQuery();
  const role = people.me?.role ?? null;
  return useMemo(() => {
    const settled = Object.fromEntries(Object.entries(checklist.ticks).filter(([id]) => !tickedHere.has(id)));
    const offers = [...toTrack.now, ...toTrack.later];
    if (view === "topic") return { view, topic: byTopic(tasks, items, settled, offers, now, whose, role) } as const;
    if (view === "tracking")
      return { view, tracking: byTracking(forYou, items, checklist.tracking, checklist.skips, checklist.ticks, toTrack, now, whose, role) } as const;
    return { view, when: byWhen(tasks, settled, offers, now, whose, role) } as const;
  }, [view, whose, now, tickedHere, tasks, forYou, items, toTrack, checklist, role]);
}
