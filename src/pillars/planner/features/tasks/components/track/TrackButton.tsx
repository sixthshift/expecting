import { Button } from "@sixthshift/design-system/button";
import { toast } from "@sixthshift/design-system/overlay";
import { Plus } from "lucide-react";
import { checklistSaves, useChecklistQuery } from "../../../../../../api/rpc/checklist";
import { useSave } from "../../../../../../app/hooks/useSave";
import type { Item } from "../../../../../../content/schema";
import { useIsTracked } from "../../hooks/useTracking";

/**
 * An entry's tasks onto To do, or off: "Add to To do" puts them on, each in
 * its week ("Add" where the row already says what; "Put back" for one taken
 * off); "Take off" takes them off, ticks kept, and a toast offers them back.
 * Either of you, for both of you.
 */
export function TrackButton({ item, short = false }: { item: Item; short?: boolean }) {
  const tracked = useIsTracked(item);
  const { data: takenOff } = useChecklistQuery({ select: (c) => c.tracking[item.id]?.tracked === false });
  const save = useSave(checklistSaves.setTracked);
  if (tracked) {
    return (
      <Button
        variant="ghost"
        size="sm"
        aria-label={`Take ${item.title} off your To do`}
        onClick={() => {
          save({ itemId: item.id, tracked: false });
          toast({ title: "Off your To do", children: item.title, action: "Undo", onAction: () => save({ itemId: item.id, tracked: true }) });
        }}
      >
        Take off
      </Button>
    );
  }
  return (
    <Button variant="outline" size="sm" aria-label={`Add ${item.title} to your To do`} onClick={() => save({ itemId: item.id, tracked: true })}>
      <Plus aria-hidden size={16} />
      {short ? (takenOff ? "Put back" : "Add") : "Add to To do"}
    </Button>
  );
}
