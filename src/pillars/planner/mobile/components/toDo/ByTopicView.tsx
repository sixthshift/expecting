import { type ByTopic, TOPIC_GROUPS } from "../../../../../lib/planner/views";
import { Group } from "./Group";

/** Topic: a group for each kind of admin, with how many are behind and done, and what you could add in it; your own tasks last. */
export function ByTopicView({ topic }: { topic: ByTopic }) {
  return (
    <>
      {topic.groups.length === 0 && topic.own.length === 0 ? <p className="text-fg-normal">Nothing to do. What you've done is below.</p> : null}
      {topic.groups.map((g) => (
        <Group
          key={g.key}
          id={`todo-${g.key}`}
          title={TOPIC_GROUPS[g.key]}
          aside={
            <>
              {g.behind > 0 ? <span className="font-medium text-fg-danger">{g.behind} behind · </span> : null}
              {g.done} done
            </>
          }
          tasks={g.tasks}
          offers={g.offers}
        />
      ))}
      {topic.own.length > 0 ? <Group id="todo-own" title="Your own" tasks={topic.own} offers={[]} /> : null}
    </>
  );
}
