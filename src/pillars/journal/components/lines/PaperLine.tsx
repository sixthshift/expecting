import { Muted } from "@sixthshift/design-system/muted";
import { FileText } from "lucide-react";
import { useState } from "react";
import { IconChip } from "../../../../components/IconChip";
import { PAPER_KIND_LABEL } from "../../../../lib/journal/papers";
import type { StoryItem } from "../../../../lib/journal/story/items";
import { PaperViewer } from "../../features/papers/components/PaperViewer";

import { Opens } from "./parts";

export function PaperLine({ item }: { item: Extract<StoryItem, { kind: "paper" }> }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Opens label={`Open: ${item.paper.title}`} onOpen={() => setOpen(true)}>
        <span className="flex items-center gap-2 text-fg-normal">
          <IconChip tone="appointments" size="small">
            <FileText size={16} />
          </IconChip>
          <span className="text-fg-strong">{item.paper.title}</span>
          <Muted>{PAPER_KIND_LABEL[item.paper.kind]}</Muted>
        </span>
      </Opens>
      {open ? <PaperViewer id={item.paper.id} onClose={() => setOpen(false)} /> : null}
    </>
  );
}
