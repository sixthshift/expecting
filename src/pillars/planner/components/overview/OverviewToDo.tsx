import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { Muted } from "@sixthshift/design-system/muted";
import { ProgressBar } from "@sixthshift/design-system/progress-bar";
import { Link } from "@tanstack/react-router";
import { ChevronRight, ListChecks } from "lucide-react";
import { useChecklistQuery } from "../../../../api/rpc/checklist";
import { standing } from "../../../../lib/planner/views";
import { usePlannerPage } from "../../contexts/PlannerPageContext";
import { useTasks } from "../../features/tasks/hooks/useTasks";
import { NextUp } from "../toDo/NextUp";
import { ToDoRow } from "../toDo/views/ToDoRow";
import { Part } from "./Part";

/** How many of To do now it lists under Next up. */
const ALSO = 3;
/** How far ahead "more in the next weeks" counts. */
const SOON_WEEKS = 4;

/**
 * To do, as it stands: how much is left, done and behind (as To do's own
 * summary says it), the one thing to do next, and a few more of what's to
 * do now, in Home's order; how many more are coming, and the way to all of
 * it. Without a due date there's no now: how it stands, and the way in.
 */
export function OverviewToDo() {
  const { plan, now } = usePlannerPage();
  const tasks = useTasks();
  const { data: ticks } = useChecklistQuery({ select: (c) => c.ticks });
  const { left, done, behind } = standing(tasks, ticks, now);
  const also = now === null ? [] : plan.now.slice(0, ALSO);
  const coming = now === null ? 0 : plan.now.length - also.length + plan.ahead.filter((a) => a.week <= now + SOON_WEEKS).length;
  return (
    <Part id="overview-todo" title="To do" icon={ListChecks} to="/planner/todo" more="All of To do">
      {left + done > 0 ? (
        <div className="flex max-w-md flex-col gap-1">
          <ProgressBar completed={done} total={left + done} showFraction={false} label="Done so far" />
          <Muted as="p">
            {left} left · {done} done
            {behind > 0 ? <span className="font-medium text-fg-danger"> · {behind} behind</span> : null}
          </Muted>
        </div>
      ) : null}
      {now === null ? (
        <p className="text-fg-normal">There's no due date yet, so nothing's pressing. To do has all of it, by when each is best done.</p>
      ) : plan.next ? (
        <NextUp entry={plan.next} size="md" />
      ) : (
        <p className="text-fg-normal">Nothing needs doing right now.</p>
      )}
      {also.length > 0 ? (
        <Card className="flex flex-col divide-y divide-border-subtle overflow-hidden p-0">
          {also.map(({ task }) => (
            <ToDoRow key={task.id} task={task} className="px-4 py-1" />
          ))}
        </Card>
      ) : null}
      {coming > 0 ? (
        <Button asChild inline intent="brand" className="min-h-11 w-fit gap-1">
          <Link to="/planner/todo">
            {coming} more in the next {SOON_WEEKS} weeks, week by week
            <ChevronRight aria-hidden size={16} />
          </Link>
        </Button>
      ) : null}
    </Part>
  );
}
