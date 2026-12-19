import { Button } from "@sixthshift/design-system/button";
import { TextInput } from "@sixthshift/design-system/text-input";
import { cn } from "@sixthshift/design-system/utils";
import { Plus } from "lucide-react";
import { type FormEvent, type ReactNode, useState } from "react";

/**
 * Something of your own in one line (a task, a line on a list, a list): its
 * words, from `start` if given, and the way to add them, a "+" named `add`
 * (or, with `addText`, a button saying it). Nothing until there are words;
 * `onAdd` with them, then the box is cleared for the next. `children`: more
 * to choose under the words (a task's day), sent with them. `autoFocus` puts
 * the cursor in the box, for one opened by a tap.
 */
export function AddOne({
  label,
  placeholder,
  add,
  addText = false,
  autoFocus = false,
  start = "",
  className,
  children,
  onAdd,
}: {
  label: string;
  placeholder: string;
  add: string;
  addText?: boolean;
  autoFocus?: boolean;
  start?: string;
  className?: string;
  children?: ReactNode;
  onAdd: (title: string) => void;
}) {
  const [title, setTitle] = useState(start.slice(0, 200));
  const empty = title.trim().length === 0;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (empty) return;
    onAdd(title);
    setTitle("");
  }

  return (
    <form onSubmit={submit} className={cn("flex flex-col gap-2", className)}>
      <div className="flex gap-2">
        <TextInput
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={placeholder}
          aria-label={label}
          maxLength={200}
          className="flex-1"
          autoFocus={autoFocus}
        />
        {addText ? (
          <Button type="submit" variant="outline" disabled={empty}>
            {add}
          </Button>
        ) : (
          <Button type="submit" variant="outline" iconOnly aria-label={add} disabled={empty}>
            <Plus aria-hidden size={16} />
          </Button>
        )}
      </div>
      {children}
    </form>
  );
}
