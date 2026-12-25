// A note, or a letter to the baby, said so.

import { cn } from "@sixthshift/design-system/utils";
import { Mail } from "lucide-react";
import { useState } from "react";
import type { StoryItem } from "../../../../lib/journal/story/items";
import { Note } from "../../features/notes/components/Note";

import { At, By, EntrySheet, Opens, useOther } from "./parts";

export function NoteLine({ item }: { item: Extract<StoryItem, { kind: "note" | "letter" }> }) {
  const [open, setOpen] = useState(false);
  const other = useOther();
  const letter = item.kind === "letter";
  return (
    <>
      <Opens label={`Open: ${item.entry.body.slice(0, 60)}`} onOpen={() => setOpen(true)}>
        {/* A letter is on its own paper, in the colour of what's kept. */}
        <span data-brand={letter ? "keep" : undefined} className={cn(letter && "my-1 block rounded-xl bg-bg-brand-subtle-hovered px-4 py-3")}>
          {letter ? (
            <span className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-fg-brand">
              <Mail aria-hidden size={14} />A letter to the baby
            </span>
          ) : null}
          <span className={cn("whitespace-pre-wrap text-fg-strong", letter && "font-display text-lg")}>{item.entry.body}</span>
          <By name={letter && item.entry.fromBoth ? "from both of you" : other(item.by)} />
          <At time={item.time} />
        </span>
      </Opens>
      {open ? (
        <EntrySheet title={letter ? "A letter to the baby" : "A note"} onClose={() => setOpen(false)}>
          <Note entry={item.entry} />
        </EntrySheet>
      ) : null}
    </>
  );
}
