import { Caption } from "@sixthshift/design-system/caption";
import { Card } from "@sixthshift/design-system/card";
import { ChevronDown } from "lucide-react";
import { type ReactNode, useState } from "react";
import type { Task } from "../../../../../content/schema";
import type { Trackable } from "../../../../../lib/planner/tracking";
import { CouldAdd } from "../../../components/toDo/views/CouldAdd";
import { ToDoRow } from "../../../components/toDo/views/ToDoRow";

/**
 * A group of a view: its title, how many, a few words on the right, then its
 * tasks and what you could add, in one box; `folded` behind its title until
 * it's opened.
 */
export function Group({
  id,
  title,
  aside,
  late = false,
  folded = false,
  tasks,
  offers,
}: {
  id: string;
  title: string;
  aside?: ReactNode;
  late?: boolean;
  folded?: boolean;
  tasks: readonly Task[];
  offers: readonly Trackable[];
}) {
  const [open, setOpen] = useState(!folded);
  const heading = (
    <>
      {title}
      <span className="font-normal text-fg-subtle">{tasks.length}</span>
      {folded ? <ChevronDown aria-hidden size={16} className={open ? "rotate-180 transition-transform" : "transition-transform"} /> : null}
      {aside ? <Caption className="ml-auto font-normal">{aside}</Caption> : null}
    </>
  );
  return (
    <section aria-labelledby={id} className="flex flex-col gap-1.5">
      <h3 id={id} className={`text-sm font-semibold ${late ? "text-fg-danger" : "text-fg-normal"}`}>
        {folded ? (
          <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="flex min-h-11 w-full items-center gap-2 text-left">
            {heading}
          </button>
        ) : (
          <span className="flex items-baseline gap-2">{heading}</span>
        )}
      </h3>
      {open ? (
        <Card className="flex flex-col divide-y divide-border-subtle overflow-hidden p-0">
          {tasks.map((task) => (
            <ToDoRow key={task.id} task={task} />
          ))}
          {offers.map((entry) => (
            <CouldAdd key={entry.item.id} entry={entry} />
          ))}
        </Card>
      ) : null}
    </section>
  );
}
