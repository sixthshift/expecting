import { Card } from "@sixthshift/design-system/card";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { IconChip, type Tone } from "./IconChip";

/**
 * A card with a head: a band of colour to the card's edges, with its icon and
 * `title`, and on the right the way on from it (`aside`). The band is the
 * brand's colour or its `tone`'s; what's under it keeps its own, so a button
 * there is the theme's, as everywhere. The library's Card has a title, but
 * inside its padding and with no colour of its own.
 */
export function HeadedCard({
  icon: Icon,
  tone,
  title,
  aside,
  children,
}: {
  icon: LucideIcon;
  tone?: Tone;
  title: ReactNode;
  aside: ReactNode;
  children: ReactNode;
}) {
  return (
    <Card size="md" className="p-0">
      {/* A pixel inside the card's corners, for its border. */}
      <div
        data-brand={tone}
        className="flex min-h-15 flex-wrap items-center justify-between gap-x-4 rounded-t-[calc(var(--border-radius-xl)-1px)] bg-bg-brand-subtle px-4 py-2"
      >
        <div className="flex items-center gap-2.5">
          <IconChip>
            <Icon size={18} />
          </IconChip>
          {title}
        </div>
        {aside}
      </div>
      <div className="flex flex-col gap-4 p-4">{children}</div>
    </Card>
  );
}
