import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

/** Where a part of the overview leads: the Planner's place it stands for. */
type Place = "/planner/todo" | "/planner/appointments" | "/planner/lists" | "/planner/weeks";

/**
 * One part of the Planner's overview: its name, the way into its own place
 * (`more`, to `to`), anything to do from here (`action`), then how it
 * stands.
 */
export function Part({
  id,
  title,
  to,
  more,
  action,
  children,
}: {
  id: string;
  title: string;
  to: Place;
  more: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <h2 id={id} className="text-lg font-display font-semibold text-fg-strong">
          {title}
        </h2>
        <div className="flex items-center gap-3">
          {action}
          <Link to={to} className="flex min-h-11 items-center gap-1 text-sm text-fg-subtle hover:text-fg-normal">
            {more}
            <ChevronRight aria-hidden size={16} />
          </Link>
        </div>
      </div>
      {children}
    </section>
  );
}
