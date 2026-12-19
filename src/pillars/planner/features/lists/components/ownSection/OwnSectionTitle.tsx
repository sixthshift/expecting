import { Button } from "@sixthshift/design-system/button";
import { DropdownMenu, DropdownMenuBody, DropdownMenuItem, DropdownMenuTrigger } from "@sixthshift/design-system/dropdown-menu";
import { TextInput } from "@sixthshift/design-system/text-input";
import { Ellipsis, PenLine, Sparkles, Trash2 } from "lucide-react";
import { type FormEvent, useState } from "react";
import { listsSaves } from "../../../../../../api/rpc/lists";
import { useSave } from "../../../../../../app/hooks/useSave";

/**
 * A section of your own's heading: its name, and a menu to rename it in
 * place or delete it, after asking, with everything in it. The heading is
 * `SectionCard`'s, drawn the same, with the menu beside it.
 */
export function OwnSectionTitle({ id, title }: { id: string; title: string }) {
  const [renaming, setRenaming] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [name, setName] = useState(title);
  const rename = useSave(listsSaves.renameSection);
  const remove = useSave(listsSaves.deleteSection);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (name.trim().length > 0 && name.trim() !== title) rename({ id, title: name });
    setRenaming(false);
  }

  if (renaming)
    return (
      <form onSubmit={submit} className="mb-1 flex gap-2">
        <TextInput
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-label="The section's name"
          maxLength={200}
          size="sm"
          className="flex-1"
          autoFocus
        />
        <Button type="submit" intent="brand" size="sm">
          Save
        </Button>
      </form>
    );

  return (
    <div className="mb-1 flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <h2 className="flex flex-1 items-center gap-2 text-sm font-semibold text-fg-strong">
          <Sparkles aria-hidden size={16} className="shrink-0 text-fg-brand" />
          {title}
        </h2>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" iconOnly aria-label={`More: ${title}`} className="-my-2 text-fg-subtle">
              <Ellipsis aria-hidden size={16} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuBody>
            <DropdownMenuItem
              icon={<PenLine aria-hidden size={16} />}
              onSelect={() => {
                setName(title);
                setRenaming(true);
              }}
            >
              Rename
            </DropdownMenuItem>
            <DropdownMenuItem intent="danger" icon={<Trash2 aria-hidden size={16} />} onSelect={() => setConfirming(true)}>
              Delete section
            </DropdownMenuItem>
          </DropdownMenuBody>
        </DropdownMenu>
      </div>
      {confirming ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-fg-normal">Delete this section and everything in it, from both phones?</span>
          <Button intent="danger" size="sm" onClick={() => remove({ id })}>
            Delete
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>
            Keep it
          </Button>
        </div>
      ) : null}
    </div>
  );
}
