import { Caption } from "@sixthshift/design-system/caption";
import { Muted } from "@sixthshift/design-system/muted";
import { useChecklistQuery } from "../../../../../../api/rpc/checklist";
import type { Item } from "../../../../../../content/schema";
import { weekInSentence } from "../../../../../../lib/labels";
import { useTasksForYou } from "../../hooks/useTasks";
import { useIsTracked } from "../../hooks/useTracking";
import { TaskRow } from "../TaskRow";
import { NotForUsRow, SkipButton } from "./NotForUs";
import { TrackButton } from "./TrackButton";

/**
 * What an entry asks you to do, at its top. Tracked, its tasks are on To do:
 * each with its tick and "Not for us", those said not for us under them to
 * bring back, and Take off. Not tracked, they're listed with when each is
 * best done, and "Add to To do" puts them on. Only the
 * tasks your answers fit.
 */
export function EntryToDo({ item }: { item: Item }) {
  const tracked = useIsTracked(item);
  const tasks = useTasksForYou().filter((t) => t.itemId === item.id);
  const { data: checklist } = useChecklistQuery();
  if (tasks.length === 0) return null;
  const skipped = tracked ? tasks.filter((t) => checklist.skips[t.id]) : [];
  const shown = tasks.filter((t) => !skipped.includes(t));
  return (
    <section aria-labelledby={`todo-${item.id}`} className="flex flex-col border-y border-border-subtle py-2">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-3">
        <h2 id={`todo-${item.id}`} className="text-xs font-semibold tracking-wide text-fg-subtle uppercase">
          {tracked ? "On your To do" : "To do"}
        </h2>
        <TrackButton item={item} />
      </div>
      {tracked ? (
        shown.map((task) => <TaskRow key={task.id} task={task} ticked={Boolean(checklist.ticks[task.id])} action={<SkipButton task={task} />} />)
      ) : (
        <>
          <Muted as="p">Not on your To do. Add it and {tasks.length === 1 ? "this joins it" : "these join it"}, each in its week.</Muted>
          <ul className="flex flex-col">
            {tasks.map((task) => (
              <li key={task.id} className="flex min-h-11 items-center gap-3 text-fg-normal">
                <span className="flex-1">{task.title}</span>
                <Caption className="shrink-0">{checklist.ticks[task.id] ? "done" : `by ${weekInSentence(task.due)}`}</Caption>
              </li>
            ))}
          </ul>
        </>
      )}
      {skipped.length > 0 ? (
        <div className="flex flex-col pt-1">
          <h3 className="text-xs text-fg-subtle">Not for us</h3>
          {skipped.map((task) => (
            <NotForUsRow key={task.id} task={task} />
          ))}
        </div>
      ) : null}
    </section>
  );
}
