import { Body } from "@sixthshift/design-system/body";
import { Card } from "@sixthshift/design-system/card";
import { Muted } from "@sixthshift/design-system/muted";
import { ChevronRight } from "lucide-react";
import { useChecklistQuery } from "../../../../api/rpc/checklist";
import type { ToDo } from "../../../../lib/planner/todo";
import { ItemLink } from "../../../library/components/itemLink/ItemLink";
import { useItems } from "../../../library/hooks/useItems";
import { DeleteOwnTask } from "../../features/tasks/components/addTask/DeleteOwnTask";
import { TaskRow } from "../../features/tasks/components/TaskRow";
import { SkipButton } from "../../features/tasks/components/track/NotForUs";
import { Whose } from "../../features/tasks/components/Whose";
import { WhenNow } from "./WhenNow";

/** The one thing to do first, given room (`size`, less inside another card): when, whose, and why it matters. Ticking it brings up the next; so does saying it's not for us. */
export function NextUp({ entry, size = "lg" }: { entry: ToDo; size?: "md" | "lg" }) {
  const { task } = entry;
  const { data: ticked } = useChecklistQuery({ select: (c) => Boolean(c.ticks[task.id]) });
  const item = useItems().find((i) => i.id === task.itemId);
  return (
    <section aria-labelledby="next-up" className="flex flex-col gap-2">
      <h3 id="next-up" className="text-sm font-semibold text-fg-normal">
        Next up
      </h3>
      <Card size={size} className="border-border-brand-subtle bg-bg-brand-subtle">
        {/* The tick's and the link's rows are tap-high: in by half of that, so the text sits at the card's padding as any card's does. */}
        <div className="-my-2 flex flex-col gap-2">
          <TaskRow task={task} ticked={ticked} action={task.origin === "own" ? <DeleteOwnTask task={task} /> : <SkipButton task={task} />} />
          <div className="flex flex-col gap-2 pl-9">
            <Muted className="flex flex-wrap items-center gap-x-2">
              <WhenNow entry={entry} />
              <Whose who={task.who} />
            </Muted>
            {item?.summary ? <Body className="max-w-prose">{item.summary}</Body> : null}
            {item ? (
              <ItemLink
                itemId={item.id}
                aria-label={`Why: ${task.title}`}
                className="flex min-h-11 w-fit items-center gap-1 text-sm font-medium text-fg-brand hover:text-fg-brand-hovered"
              >
                Why it matters, and how
                <ChevronRight aria-hidden size={16} />
              </ItemLink>
            ) : null}
          </div>
        </div>
      </Card>
    </section>
  );
}
