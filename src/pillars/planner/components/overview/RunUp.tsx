import { Muted } from "@sixthshift/design-system/muted";
import { Link } from "@tanstack/react-router";
import { Milestone } from "lucide-react";
import { inWeeks } from "../../../../lib/labels";
import { weekLabel } from "../../../../lib/timeline";
import { usePlannerPage } from "../../contexts/PlannerPageContext";
import { Part } from "./Part";

/**
 * The run-up, as it stands: each stage ahead (weeks people mark: by 32
 * weeks, by full term, before the birth), how far off, how many are left,
 * and how much of it is done as a bar; each to its place on the chart. The
 * tasks themselves are To do's.
 */
export function RunUp() {
  const { stages, now } = usePlannerPage();
  if (stages.length === 0) return null;
  return (
    <Part id="overview-run-up" title="The run-up" icon={Milestone} tone="read" to="/planner/weeks" more="Across the weeks">
      <div className="flex flex-col divide-y divide-border-subtle">
        {stages.map((stage) => {
          const total = stage.ahead.length + stage.done.length;
          return (
            <Link
              key={stage.end}
              to="/planner/weeks"
              search={{ stage: stage.end }}
              aria-label={`${stage.title}, on the chart`}
              className="group flex flex-col gap-2 py-3 first:pt-0 last:pb-0"
            >
              <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="font-medium text-fg-strong group-hover:underline">{stage.title}</span>
                <Muted>
                  {now === null ? weekLabel(stage.end) : inWeeks(stage.end - now)} · {stage.ahead.length} left
                </Muted>
              </span>
              {total > 0 ? (
                <span role="img" aria-label={`${stage.done.length} of ${total} done`} className="flex h-1.5 overflow-hidden rounded-full bg-bg-subtle">
                  <span className="bg-bg-brand-strong" style={{ width: `${(stage.done.length / total) * 100}%` }} />
                </span>
              ) : null}
            </Link>
          );
        })}
      </div>
    </Part>
  );
}
