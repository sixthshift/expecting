import { Card } from "@sixthshift/design-system/card";
import type { ByWhen } from "../../../../../lib/planner/views";
import { whenFar, whenRange, whenTitle } from "../../../../../lib/planner/views";
import { Fold } from "../../../components/Fold";
import { ToDoRow } from "../../../components/toDo/views/ToDoRow";
import { usePlannerPage } from "../../../contexts/PlannerPageContext";
import { Group } from "./Group";

/** When: Behind, then week by week (only weeks with something in; more than six weeks off, folded), what you could add at its time; then what was missed long ago, folded. */
export function ByWhenView({ when }: { when: ByWhen }) {
  const { now } = usePlannerPage();
  return (
    <>
      {when.groups.length === 0 ? <p className="text-fg-normal">Nothing to do. What you've done is below.</p> : null}
      {when.groups.map((g) => (
        <Group
          key={g.key}
          id={`todo-${g.key}`}
          title={now === null ? "To do" : whenTitle(g.week, now)}
          aside={now === null ? "by when each is best done" : whenRange(g.week, now)}
          late={g.key === "behind"}
          folded={now !== null && whenFar(g.week, now)}
          tasks={g.tasks}
          offers={g.offers}
        />
      ))}
      {when.earlier.length > 0 ? (
        <Fold title="Missed earlier" count={when.earlier.length} folded>
          <Card className="flex flex-col divide-y divide-border-subtle overflow-hidden p-0">
            {when.earlier.map((task) => (
              <ToDoRow key={task.id} task={task} />
            ))}
          </Card>
        </Fold>
      ) : null}
    </>
  );
}
