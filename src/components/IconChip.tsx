import { cn } from "@sixthshift/design-system/utils";
import type { ReactNode } from "react";

/**
 * What a colour beside the brand is for (src/styles/theme/tones.css), as a
 * `data-brand` on the element it colours. To do has none: it's the brand's.
 */
export type Tone = "appointments" | "keep" | "read";

const SIZE = { small: "size-7", medium: "size-9", large: "size-11" } as const;

/**
 * An icon on a round of colour, which says what kind of thing it's beside: the
 * brand's, or its `tone`'s. Inside an element already in a tone it takes that.
 * Decoration: the words beside it say it too.
 */
export function IconChip({ tone, size = "medium", className, children }: { tone?: Tone; size?: keyof typeof SIZE; className?: string; children: ReactNode }) {
  return (
    <span
      aria-hidden
      data-brand={tone}
      className={cn("flex shrink-0 items-center justify-center rounded-full bg-(--expecting-chip) text-(--expecting-on-chip)", SIZE[size], className)}
    >
      {children}
    </span>
  );
}
