import { type ByWhen, whenRange, whenTitle } from "../../../../../lib/planner/views";
import { Fold } from "../../../components/Fold";
import { CouldAdd } from "../../../components/toDo/views/CouldAdd";
import { ToDoRow } from "../../../components/toDo/views/ToDoRow";
import { usePlannerPage } from "../../../contexts/PlannerPageContext";
import { Board, Column } from "./Board";

/**
 * When on a desktop: Behind, then a column a week (only weeks with
 * something in), side by side, now to later left to right, nothing folded; each task a card with its topic,
 * what you could add at the foot of its column. What was missed long ago is
 * under the board, folded.
 */
export function WhenBoard({ when }: { when: ByWhen }) {
  const { now } = usePlannerPage();
  return (
    <>
      {when.groups.length === 0 ? <p className="text-fg-normal">Nothing to do. What you've done is below.</p> : null}
      <Board label="To do by when">
        {when.groups.map((g) => (
          <Column
            key={g.key}
            id={`todo-${g.key}`}
            title={now === null ? "To do" : whenTitle(g.week, now)}
            count={g.tasks.length}
            aside={now === null ? "by when each is best done" : whenRange(g.week, now)}
            late={g.key === "behind"}
          >
            {g.tasks.map((task) => (
              <ToDoRow key={task.id} task={task} card topic />
            ))}
            {g.offers.map((entry) => (
              <CouldAdd key={entry.item.id} entry={entry} card />
            ))}
          </Column>
        ))}
      </Board>
      {when.earlier.length > 0 ? (
        <Fold title="Missed earlier" count={when.earlier.length} folded>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(17rem,1fr))] gap-2">
            {when.earlier.map((task) => (
              <ToDoRow key={task.id} task={task} card topic />
            ))}
          </div>
        </Fold>
      ) : null}
    </>
  );
}
