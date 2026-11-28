import { useMemo } from "react";
import { useChecklistQuery } from "../../../../../api/rpc/checklist";
import { useNow } from "../../../../../api/rpc/settings";
import type { Item, Task } from "../../../../../content/schema";
import { isTracked, type ToTrack, toTrack } from "../../../../../lib/planner/tracking";
import { useItems } from "../../../../library/hooks/useItems";
import { useTasksForYou } from "./useTasks";

/** Whether an entry's tasks are on To do. */
export function useIsTracked(item: Pick<Item, "id" | "core" | "extra">): boolean {
  const { data: tracking } = useChecklistQuery({ select: (c) => c.tracking });
  return isTracked(item, tracking);
}

/** What you could add to To do: worth tracking now, further off, and stopped (src/lib/planner/tracking.ts). */
export function useToTrack(): ToTrack {
  const tasks = useTasksForYou();
  const items = useItems();
  const now = useNow();
  const { data: tracking } = useChecklistQuery({ select: (c) => c.tracking });
  return useMemo(() => toTrack(tasks, items, tracking, now), [tasks, items, tracking, now]);
}

/** The tasks said not for us, of entries still tracked: off To do, to bring back. */
export function useNotForUs(): Task[] {
  const tasks = useTasksForYou();
  const items = useItems();
  const { data: checklist } = useChecklistQuery();
  return useMemo(() => {
    const tracked = new Set(items.filter((i) => isTracked(i, checklist.tracking)).map((i) => i.id));
    return tasks.filter((t) => t.itemId !== null && tracked.has(t.itemId) && checklist.skips[t.id]);
  }, [tasks, items, checklist.tracking, checklist.skips]);
}
