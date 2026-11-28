import { toast } from "@sixthshift/design-system/overlay";
import { checklistSaves, useChecklistQuery } from "../../../../../../api/rpc/checklist";
import { usePeopleQuery } from "../../../../../../api/rpc/people";
import { useSave } from "../../../../../../app/hooks/useSave";
import type { Task } from "../../../../../../content/schema";
import { nameBy } from "../../../../../../lib/people";

/**
 * A built-in task's "Not for us": off To do, the rest of its entry kept, and a
 * toast offers it back. Not a tick: it was never done, so it's never "set in
 * motion" either. Nothing for your own task, which is deleted instead.
 */
export function SkipButton({ task }: { task: Task }) {
  const save = useSave(checklistSaves.setSkipped);
  if (task.origin === "own") return null;
  return (
    <button
      type="button"
      aria-label={`Not for us: ${task.title}`}
      className="min-h-11 shrink-0 px-1 text-xs text-fg-subtle underline hover:text-fg-normal"
      onClick={() => {
        save({ taskId: task.id, skipped: true });
        toast({ title: "Not for us", children: task.title, action: "Undo", onAction: () => save({ taskId: task.id, skipped: false }) });
      }}
    >
      Not for us
    </button>
  );
}

/** A task said not for us: its title, who said so, and the way back onto To do. */
export function NotForUsRow({ task }: { task: Task }) {
  const save = useSave(checklistSaves.setSkipped);
  const { data: by } = useChecklistQuery({ select: (c) => c.skips[task.id]?.by ?? null });
  const { data: people } = usePeopleQuery();
  const who = nameBy(by, people.me, people.people);
  return (
    <div className="flex min-h-11 items-center gap-3">
      <span className="flex-1 text-fg-subtle">
        {task.title}
        {who ? <span className="text-xs"> · {who === "You" ? "you said not for us" : `${who} said not for us`}</span> : null}
      </span>
      <button
        type="button"
        aria-label={`Bring back: ${task.title}`}
        className="min-h-11 shrink-0 px-1 text-xs text-fg-subtle underline hover:text-fg-normal"
        onClick={() => save({ taskId: task.id, skipped: false })}
      >
        Bring back
      </button>
    </div>
  );
}
