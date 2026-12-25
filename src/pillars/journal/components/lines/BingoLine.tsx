// A bingo or a full house.

import { PartyPopper } from "lucide-react";
import { IconChip } from "../../../../components/IconChip";
import type { StoryItem } from "../../../../lib/journal/story/items";

import { usePersonName } from "./parts";

/** A bingo or a full house on someone's card, on the day it came. */
export function BingoLine({ item }: { item: Extract<StoryItem, { kind: "bingo" }> }) {
  const who = usePersonName()(item.moment.personId);
  return (
    <p className="flex items-center gap-2 py-1 font-medium text-fg-strong">
      <IconChip tone="read" size="small">
        <PartyPopper size={16} />
      </IconChip>
      {item.moment.kind === "full" ? `${who === "You" ? "Your" : `${who}'s`} full house at pregnancy bingo` : `${who} got bingo!`}
    </p>
  );
}
