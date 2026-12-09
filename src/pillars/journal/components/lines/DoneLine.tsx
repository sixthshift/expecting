import { Muted } from "@sixthshift/design-system/muted";
// A task done in the Planner.

import { Check } from "lucide-react";
import type { StoryItem } from "../../../../lib/journal/story/items";

export function DoneLine({ item }: { item: Extract<StoryItem, { kind: "done" }> }) {
  return (
    <Muted as="p" className="flex items-center gap-2 py-1">
      <Check aria-hidden size={14} className="shrink-0" />
      <span>
        <span className="sr-only">Done: </span>
        {item.title}
      </span>
    </Muted>
  );
}
