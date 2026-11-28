import type { Task } from "../../../../../content/schema";
import { WEEKS } from "../../../../../lib/timeline";
import { usePlannerPage } from "../../../contexts/PlannerPageContext";
import { AddTask } from "../../../features/tasks/components/addTask/AddTask";
import { NotForUsRow } from "../../../features/tasks/components/track/NotForUs";
import { useNotForUs } from "../../../features/tasks/hooks/useTracking";
import { Fold } from "../../Fold";
import { ToDoRow } from "./ToDoRow";

/** What closes a view: what's done and what's not for us, folded, and a task of your own. */
export function ToDoFoot({ done }: { done: readonly Task[] }) {
  const { now } = usePlannerPage();
  const notForUs = useNotForUs();
  return (
    <>
      {done.length > 0 ? (
        <Fold title="Done" count={done.length} folded>
          <div className="flex flex-col divide-y divide-border-subtle overflow-hidden rounded-xl border border-border-subtle bg-bg-normal">
            {done.map((task) => (
              <ToDoRow key={task.id} task={task} />
            ))}
          </div>
        </Fold>
      ) : null}
      {notForUs.length > 0 ? (
        <Fold title="Not for us" count={notForUs.length} folded>
          {notForUs.map((task) => (
            <NotForUsRow key={task.id} task={task} />
          ))}
        </Fold>
      ) : null}
      {/* Expecting knows what needs doing; this is for the odd thing it couldn't. */}
      <AddTask week={now ?? WEEKS.first} />
    </>
  );
}
