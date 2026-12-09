import { Card } from "@sixthshift/design-system/card";
import type { Task } from "../../../../../content/schema";
import { AddTask } from "../../../features/tasks/components/addTask/AddTask";
import { NotForUsRow } from "../../../features/tasks/components/track/NotForUs";
import { useNotForUs } from "../../../features/tasks/hooks/useTracking";
import { Fold } from "../../Fold";
import { ToDoRow } from "./ToDoRow";

/** What closes a view: what's done and what's not for us, folded, and a task of your own. */
export function ToDoFoot({ done }: { done: readonly Task[] }) {
  const notForUs = useNotForUs();
  return (
    <>
      {done.length > 0 ? (
        <Fold title="Done" count={done.length} folded>
          <Card className="flex flex-col divide-y divide-border-subtle overflow-hidden p-0">
            {done.map((task) => (
              <ToDoRow key={task.id} task={task} />
            ))}
          </Card>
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
      <AddTask />
    </>
  );
}
