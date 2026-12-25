// The night it started (It's time).

import { Hourglass } from "lucide-react";
import { useState } from "react";
import { NightDetail } from "../../../../app/features/itsTime/components/night/NightDetail";
import { IconChip } from "../../../../components/IconChip";
import { nightLine } from "../../../../lib/itsTime";
import type { StoryItem } from "../../../../lib/journal/story/items";

import { EntrySheet, Opens } from "./parts";

export function NightLine({ item }: { item: Extract<StoryItem, { kind: "night" }> }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Opens label="Open: it started" onOpen={() => setOpen(true)}>
        <span className="flex items-start gap-2 text-fg-normal">
          <IconChip tone="keep" size="small">
            <Hourglass size={16} />
          </IconChip>
          <span>{nightLine(item.night)}</span>
        </span>
      </Opens>
      {open ? (
        <EntrySheet title="It started" onClose={() => setOpen(false)}>
          <NightDetail night={item.night} onDeleted={() => setOpen(false)} />
        </EntrySheet>
      ) : null}
    </>
  );
}
