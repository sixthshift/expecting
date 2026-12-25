import { Card } from "@sixthshift/design-system/card";
import { Link } from "@tanstack/react-router";
import { ChevronRight, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { IconChip, type Tone } from "../../../../components/IconChip";

/** Where a part of the overview leads: the Planner's place it stands for. */
type Place = "/planner/todo" | "/planner/appointments" | "/planner/shopping" | "/planner/weeks";

/**
 * One part of the Planner's overview, a card of its own: its name, the way
 * into its own place (`more`, to `to`), anything to do from here
 * (`action`), then how it stands.
 */
export function Part({
  id,
  title,
  icon: Icon,
  tone,
  to,
  more,
  action,
  children,
}: {
  id: string;
  title: string;
  icon: LucideIcon;
  /** What kind of thing it is, for the colour of its icon, its way in and its bar. */
  tone?: Tone;
  to: Place;
  more: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} data-brand={tone} className="min-w-0">
      <Card size="md" className="flex flex-col gap-4">
        <div className="-my-1 flex flex-wrap items-center justify-between gap-x-3">
          <h2 id={id} className="flex items-center gap-2.5 font-display text-lg font-semibold text-fg-strong">
            <IconChip>
              <Icon size={18} />
            </IconChip>
            {title}
          </h2>
          <div className="flex items-center gap-3">
            {action}
            <Link to={to} className="flex min-h-11 items-center gap-1 text-sm font-medium text-fg-brand hover:text-fg-brand-hovered">
              {more}
              <ChevronRight aria-hidden size={16} />
            </Link>
          </div>
        </div>
        {children}
      </Card>
    </section>
  );
}
