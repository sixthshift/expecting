import { Button } from "@sixthshift/design-system/button";
import { Plus } from "lucide-react";
import { useState } from "react";
import { listsSaves } from "../../../../../../api/rpc/lists";
import { useSave } from "../../../../../../app/hooks/useSave";
import { newId } from "../../../../../../lib/outbox";
import { AddOne } from "../../../../components/AddOne";

/**
 * A line of your own in a section (`section`, null for none), for what
 * Expecting couldn't know: "Add" at the section's foot, then the box, which
 * stays open for the next until it's shut. `open` starts it open, as a
 * section of your own just made is.
 */
export function AddLine({ listId, section, name, open: startOpen = false }: { listId: string; section: string | null; name: string; open?: boolean }) {
  const add = useSave(listsSaves.addLine);
  const [open, setOpen] = useState(startOpen);
  if (!open)
    return (
      <Button variant="ghost" size="sm" aria-label={`Add to ${name}`} onClick={() => setOpen(true)} className="-ml-2 mt-1 w-fit text-fg-subtle">
        <Plus aria-hidden size={16} />
        Add
      </Button>
    );
  return (
    <AddOne
      label={`Something to add to ${name}`}
      placeholder="Add something…"
      add="Add it"
      className="mt-2"
      autoFocus={!startOpen}
      onAdd={(title) => add({ id: newId(), listId, title, section })}
    />
  );
}
