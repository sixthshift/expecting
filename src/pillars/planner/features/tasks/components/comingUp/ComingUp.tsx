import { Caption } from "@sixthshift/design-system/caption";
import { useChecklistQuery } from "../../../../../../api/rpc/checklist";
import { usePeopleQuery } from "../../../../../../api/rpc/people";
import { useNow } from "../../../../../../api/rpc/settings";
import { whose } from "../../../../../../lib/people";
import { comingUp } from "../../../../../../lib/planner/todo";
import { trimester, weekLabel } from "../../../../../../lib/timeline";
import { ItemLink } from "../../../../../library/components/itemLink/ItemLink";
import { useTasks } from "../../hooks/useTasks";

/** How many Coming up shows; the Planner has the rest. */
const SHOWN = 5;

/**
 * The heads-up after To do now: what falls in the weeks after it, by week, so
 * nothing arrives as a surprise. Each one goes to why it matters.
 */
export function ComingUp() {
  const { me, people } = usePeopleQuery().data;
  const { data: checklist } = useChecklistQuery();
  const now = useNow();
  const tasks = useTasks();
  if (now === null) return null;
  const list = comingUp(tasks, checklist.ticks, now).slice(0, SHOWN);
  if (list.length === 0) return null;

  return (
    <section aria-labelledby="coming-up" className="flex flex-col gap-2">
      <h2 id="coming-up" className="text-sm font-semibold text-fg-normal">
        Coming up
      </h2>
      <ul className="flex flex-col">
        {list.map(({ task, week, deadline }) => {
          const row = (
            <>
              <span
                data-brand={trimester(week).key}
                className="shrink-0 rounded-full bg-bg-brand-subtle-hovered px-2.5 py-0.5 text-xs font-semibold text-fg-brand tabular-nums"
              >
                {weekLabel(week)}
              </span>
              <span className="flex flex-1 flex-col">
                <span className="text-fg-normal">{task.title}</span>
                <Caption>
                  {deadline ? "deadline" : "best done by then"}
                  {task.who === "together" ? null : ` · ${whose(task.who, me, people)}`}
                </Caption>
              </span>
            </>
          );
          return (
            <li key={task.id}>
              {task.itemId ? (
                <ItemLink itemId={task.itemId} className="flex min-h-11 items-baseline gap-3 py-1.5 hover:text-fg-strong">
                  {row}
                </ItemLink>
              ) : (
                <div className="flex min-h-11 items-baseline gap-3 py-1.5">{row}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
