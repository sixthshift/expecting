import { Badge } from "@sixthshift/design-system/badge";
import type { Task } from "../../../../../content/schema";
import { whenWords } from "../../../../../lib/planner/views";
import { usePlannerPage } from "../../../contexts/PlannerPageContext";

/** When a task is, in a few words: late in the danger colour, a deadline close as a warning, else plain. */
export function When({ task }: { task: Task }) {
  const { now } = usePlannerPage();
  const { text, tone } = whenWords(task, now);
  if (tone === "deadline") {
    return (
      <Badge size="sm" variant="soft" intent="warning">
        {text}
      </Badge>
    );
  }
  return <span className={tone === "late" ? "whitespace-nowrap font-medium text-fg-danger" : "whitespace-nowrap"}>{text}</span>;
}
