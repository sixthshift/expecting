import { Muted } from "@sixthshift/design-system/muted";
import { Star } from "lucide-react";
import { useState } from "react";
import { IconChip } from "../../../../components/IconChip";
import { firstOf } from "../../../../lib/journal/firsts";
import type { StoryItem } from "../../../../lib/journal/story/items";
import { FirstSheet } from "../../features/firsts/components/FirstSheet";

import { Opens, usePersonName } from "./parts";

export function FirstLine({ item }: { item: Extract<StoryItem, { kind: "first" }> }) {
  const [open, setOpen] = useState(false);
  const name = usePersonName();
  const { title, question } = firstOf(item.mark.key);
  return (
    <>
      <Opens label={`Open: ${title}`} onOpen={() => setOpen(true)}>
        <span className="flex items-center gap-2 font-display text-lg font-semibold text-fg-strong">
          <IconChip tone="keep" size="small">
            <Star size={15} className="fill-current" />
          </IconChip>
          {title}
        </span>
        {item.mark.words.length > 0 ? (
          item.mark.words.map((w) => (
            <span key={w.by} className="mt-1 block border-l-2 border-border-brand pl-3 text-fg-normal">
              {w.body}
              <Muted> — {name(w.by)}</Muted>
            </span>
          ))
        ) : (
          <Muted className="mt-0.5 block">{question}</Muted>
        )}
      </Opens>
      {open ? <FirstSheet mark={item.mark} onClose={() => setOpen(false)} /> : null}
    </>
  );
}
