import { Caption } from "@sixthshift/design-system/caption";
import { cn } from "@sixthshift/design-system/utils";
import { Plus } from "lucide-react";
import type { Trackable } from "../../../../../lib/planner/tracking";
import { ItemLink } from "../../../../library/components/itemLink/ItemLink";
import { TrackButton } from "../../../features/tasks/components/track/TrackButton";

/** An entry you could add, among To do's rows at its time or in its topic: dashed, what it asks and by when, and Add; a `card` in a board's column. */
export function CouldAdd({ entry, card = false }: { entry: Trackable; card?: boolean }) {
  const n = entry.tasks.length;
  return (
    <div
      className={cn(
        "flex min-h-12 items-center gap-3 border-dashed bg-bg-subtle px-3 py-1.5",
        card ? "flex-wrap rounded-lg border border-border-normal" : "border-t border-border-subtle first:border-t-0"
      )}
    >
      <span aria-hidden className="grid size-5 shrink-0 place-items-center rounded border border-dashed border-border-normal text-fg-subtle">
        <Plus size={12} />
      </span>
      <div className="flex min-w-0 flex-1 basis-0 flex-col">
        <ItemLink itemId={entry.item.id} className={cn("text-fg-normal hover:underline", card && "text-sm font-medium")}>
          {entry.item.title}
        </ItemLink>
        <Caption>
          Not on your To do · {n === 1 ? entry.tasks[0]!.title : `${n} things`}
          {entry.until !== null ? `, by week ${entry.until}` : ""}
        </Caption>
      </div>
      <span className={card ? "ml-8 basis-full pb-1" : undefined}>
        <TrackButton item={entry.item} short />
      </span>
    </div>
  );
}
