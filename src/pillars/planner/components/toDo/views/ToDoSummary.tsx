import { Muted } from "@sixthshift/design-system/muted";
import { useChecklistQuery } from "../../../../../api/rpc/checklist";
import { usePeopleQuery } from "../../../../../api/rpc/people";
import { standing, whoseFits } from "../../../../../lib/planner/views";
import { usePlannerPage } from "../../../contexts/PlannerPageContext";
import { useTasks } from "../../../features/tasks/hooks/useTasks";
import { useToDoView } from "../../../hooks/useToDoView";

/** How To do stands, for whose is shown: how many are left, done and behind. For yours alone, how many more are both of yours. */
export function ToDoSummary() {
  const { whose } = useToDoView();
  const { now } = usePlannerPage();
  const tasks = useTasks();
  const { data: ticks } = useChecklistQuery({ select: (c) => c.ticks });
  const { data: people } = usePeopleQuery();
  const role = people.me?.role ?? null;
  const shown = tasks.filter((t) => whoseFits(t, whose, role));
  const { left, done, behind } = standing(shown, ticks, now);
  const together = whose === "everyone" ? 0 : tasks.filter((t) => t.who === "together" && !ticks[t.id]).length;
  return (
    <Muted as="div" className="flex flex-col gap-1">
      <p>
        {left} left · {done} done
        {behind > 0 ? <span className="font-medium text-fg-danger"> · {behind} behind</span> : null}
      </p>
      {together > 0 ? <p>{together} more are for both of you, under Everyone.</p> : null}
    </Muted>
  );
}
