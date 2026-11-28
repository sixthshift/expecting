import { cn } from "@sixthshift/design-system/utils";
import { ChevronRight } from "lucide-react";
import { useChecklistQuery } from "../../../../../api/rpc/checklist";
import type { Task } from "../../../../../content/schema";
import { TOPIC_GROUP, TOPIC_GROUPS } from "../../../../../lib/planner/views";
import { ItemLink } from "../../../../library/components/itemLink/ItemLink";
import { useItems } from "../../../../library/hooks/useItems";
import { usePlannerPage } from "../../../contexts/PlannerPageContext";
import { DeleteOwnTask } from "../../../features/tasks/components/addTask/DeleteOwnTask";
import { TaskRow } from "../../../features/tasks/components/TaskRow";
import { Whose } from "../../../features/tasks/components/Whose";
import { When } from "./When";

/**
 * One of To do's tasks in a view: its tick, when and whose under it, and the
 * way into its entry (beside the page on a desktop), where it says why it's
 * on your list and can be said not for us. Your own task's delete instead.
 * Ticked, it stays put until the next visit. As a `card` (a board's column),
 * boxed on its own with its when under its title (`narrow`: under it, unboxed, in a board's card), and with `topic`, its
 * topic's group as a tag. `className` for where it sits (its inset in a box).
 */
export function ToDoRow({
  task,
  card = false,
  narrow = false,
  topic = false,
  className,
}: {
  task: Task;
  card?: boolean;
  narrow?: boolean;
  topic?: boolean;
  className?: string;
}) {
  const { stay } = usePlannerPage();
  const { data: ticked } = useChecklistQuery({ select: (c) => Boolean(c.ticks[task.id]) });
  const item = useItems().find((i) => i.id === task.itemId);
  return (
    <div className={cn("px-3", card && "rounded-lg border border-border-subtle bg-bg-normal", className)}>
      <TaskRow
        task={task}
        ticked={ticked}
        stack={card || narrow ? "always" : true}
        meta={
          ticked ? (
            <span>done</span>
          ) : (
            <span className="flex flex-wrap items-center gap-x-2">
              <When task={task} />
              <Whose who={task.who} />
              {topic && item ? <span className="whitespace-nowrap rounded bg-bg-subtle px-1.5">{TOPIC_GROUPS[TOPIC_GROUP[item.topic]]}</span> : null}
            </span>
          )
        }
        onTick={(next) => next && stay(task.id)}
        action={
          task.origin === "own" ? (
            <DeleteOwnTask task={task} />
          ) : task.itemId ? (
            <ItemLink
              itemId={task.itemId}
              aria-label={`Open: ${task.title}`}
              className="flex min-h-11 min-w-8 shrink-0 items-center justify-center text-fg-subtle hover:text-fg-normal"
            >
              <ChevronRight aria-hidden size={16} />
            </ItemLink>
          ) : null
        }
      />
    </div>
  );
}
