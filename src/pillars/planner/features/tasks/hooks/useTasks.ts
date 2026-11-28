import { useMemo } from "react";
import { useChecklistQuery } from "../../../../../api/rpc/checklist";
import { useAnswersQuery } from "../../../../../api/rpc/facts";
import { useSettingsQuery } from "../../../../../api/rpc/settings";
import type { Task } from "../../../../../content/schema";
import { tailorTasks } from "../../../../../content/tailor";
import { factsOf } from "../../../../../lib/facts";
import { trackedTasks } from "../../../../../lib/planner/tracking";
import { useItems } from "../../../../library/hooks/useItems";

/**
 * To do: the tasks of the entries you track, less those said not for us, and
 * your own (src/lib/planner/tracking.ts). What Home, the Planner, the weeks and
 * the timeline draw.
 */
export function useTasks(): Task[] {
  const items = useItems();
  const forYou = useTasksForYou();
  const { data: checklist } = useChecklistQuery();
  return useMemo(() => trackedTasks(forYou, items, checklist.tracking, checklist.skips), [forYou, items, checklist.tracking, checklist.skips]);
}

/**
 * Every task for you, tracked or not: those of the entries your answers and
 * extras show whose own answers fit, timed, then your own. What an entry
 * shows of its tasks, what To do offers to track, and what was set in motion.
 */
export function useTasksForYou(): Task[] {
  const items = useItems();
  const { data: facts } = useAnswersQuery({ select: factsOf });
  const { data: settings } = useSettingsQuery();
  const { data: ownTasks } = useChecklistQuery({ select: (c) => c.ownTasks });
  return useMemo(() => tailorTasks(items, facts, settings.dueDate, ownTasks), [items, facts, settings.dueDate, ownTasks]);
}
