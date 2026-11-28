import { type ByTopic, TOPIC_GROUPS } from "../../../../../lib/planner/views";
import { CouldAdd } from "../../../components/toDo/views/CouldAdd";
import { ToDoRow } from "../../../components/toDo/views/ToDoRow";
import { Column } from "./Board";

/**
 * Topic on a desktop: a column for each kind of admin, in order of when, with
 * how many are behind and done and what you could add at its foot; your own
 * last. Five or six groups of very different lengths don't fit side by side,
 * so they flow as a masonry board: as many across as there's room for
 * (about three at 1440px), each as tall as it is.
 */
export function TopicBoard({ topic }: { topic: ByTopic }) {
  if (topic.groups.length === 0 && topic.own.length === 0) return <p className="text-fg-normal">Nothing to do. What you've done is below.</p>;
  return (
    <section aria-label="To do by topic" className="columns-[20rem] gap-3 [&>*]:mb-3 [&>*]:break-inside-avoid">
      {topic.groups.map((g) => (
        <Column
          key={g.key}
          id={`todo-${g.key}`}
          title={TOPIC_GROUPS[g.key]}
          count={g.tasks.length}
          aside={
            <>
              {g.behind > 0 ? <span className="font-medium text-fg-danger">{g.behind} behind · </span> : null}
              {g.done} done
            </>
          }
        >
          {g.tasks.map((task) => (
            <ToDoRow key={task.id} task={task} card />
          ))}
          {g.offers.map((entry) => (
            <CouldAdd key={entry.item.id} entry={entry} card />
          ))}
        </Column>
      ))}
      {topic.own.length > 0 ? (
        <Column id="todo-own" title="Your own" count={topic.own.length}>
          {topic.own.map((task) => (
            <ToDoRow key={task.id} task={task} card />
          ))}
        </Column>
      ) : null}
    </section>
  );
}
