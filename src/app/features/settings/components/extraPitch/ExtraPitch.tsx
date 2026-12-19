import { Caption } from "@sixthshift/design-system/caption";
import { cn } from "@sixthshift/design-system/utils";
import { ChevronDown } from "lucide-react";
import { type ReactNode, useId, useState } from "react";
import { useChecklistQuery } from "../../../../../api/rpc/checklist";
import { useAnswersQuery } from "../../../../../api/rpc/facts";
import { usePeopleQuery } from "../../../../../api/rpc/people";
import { useNow } from "../../../../../api/rpc/settings";
import { type AddsLine, type ExtraAdds, extraAdds, extraAddsLine, extraLineWhere, extraTaskWhen } from "../../../../../lib/extras";
import { factsOf } from "../../../../../lib/facts";
import { whose } from "../../../../../lib/people";
import type { Week } from "../../../../../lib/timeline";
import { ItemLink } from "../../../../../pillars/library/components/itemLink/ItemLink";
import type { Extra } from "../../model/extras";

/**
 * An extra, wherever it's offered: its name (drawn by whoever offers it, as
 * a label, a heading or a button's text), its pitch, what tool it brings
 * beyond its items, and a line worked out from its items: what it adds and
 * when ("Adds 2 to-dos · the first in 3 weeks"), or once it's `on`, how its
 * to-dos stand ("1 of 2 to-dos done"). With `details`, that line opens to list
 * them, each where it lands; without (inside a button, as onboarding's are),
 * it's only the line. Inside a column.
 */
export function ExtraPitch({
  extra,
  pitchClassName,
  details = true,
  on = false,
  children,
}: {
  extra: Extra;
  pitchClassName: string;
  details?: boolean;
  /** It's on: the line is its progress, and what it adds is also what turning it off puts away. */
  on?: boolean;
  children: ReactNode;
}) {
  const { data: facts } = useAnswersQuery({ select: factsOf });
  const { ticks, skips } = useChecklistQuery().data;
  const now = useNow();
  const adds = extraAdds(extra.id, facts);
  const line = extraAddsLine(adds, { on, now, ticks, skips });
  return (
    <>
      {children}
      <span className={pitchClassName}>{extra.pitch}</span>
      {extra.tool ? <span className="text-xs font-medium text-fg-brand">And {extra.tool}</span> : null}
      {line === null ? null : details ? <WhatItAdds adds={adds} line={line} on={on} now={now} ticks={ticks} skips={skips} /> : <Line line={line} />}
    </>
  );
}

/** "Adds 2 to-dos · 1 already past due", the note a warning when it's late. */
function Line({ line }: { line: AddsLine }) {
  return (
    <Caption>
      {line.text}
      {line.note ? <span className={cn(line.late && "font-medium text-fg-warning")}> · {line.note}</span> : null}
    </Caption>
  );
}

/** The line, opening in place to the to-dos (with when, and whose), the things to get (with their list) and the reads. */
function WhatItAdds({
  adds,
  line,
  on,
  now,
  ticks,
  skips,
}: {
  adds: ExtraAdds;
  line: AddsLine;
  on: boolean;
  now: Week | null;
  ticks: Record<string, unknown>;
  skips: Record<string, unknown>;
}) {
  const [open, setOpen] = useState(false);
  const { me, people } = usePeopleQuery().data;
  const id = useId();
  const tasks = adds.tasks.filter((t) => !skips[t.id]);
  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="flex w-fit items-center gap-1 text-left underline-offset-2 hover:underline"
      >
        <Line line={line} />
        <ChevronDown aria-hidden size={14} className={cn("shrink-0 text-fg-subtle transition-transform", open && "rotate-180")} />
      </button>
      {open ? (
        <div id={id} className="flex flex-col gap-2 text-xs text-fg-normal">
          {tasks.length > 0 ? (
            <Part title="On To do">
              {tasks.map((t) => {
                const when = extraTaskWhen(t, now, on && Boolean(ticks[t.id]));
                return (
                  <li key={t.id}>
                    {t.title}
                    <span className={when.late ? "font-medium text-fg-warning" : "text-fg-subtle"}> · {when.text}</span>
                    {t.who === "together" ? null : <span className="text-fg-subtle"> · {whose(t.who, me, people)}</span>}
                  </li>
                );
              })}
            </Part>
          ) : null}
          {adds.lines.length > 0 ? (
            <Part title="On the shopping">
              {adds.lines.map((l) => (
                <li key={l.id}>
                  {l.title} <span className="text-fg-subtle">· {extraLineWhere(l)}</span>
                </li>
              ))}
            </Part>
          ) : null}
          <Part title="In the Library">
            {adds.reads.map((i) => (
              <li key={i.id}>
                <ItemLink itemId={i.id} className="underline underline-offset-2 hover:text-fg-strong">
                  {i.title}
                </ItemLink>
              </li>
            ))}
          </Part>
          {on ? <span className="text-fg-subtle">Turned off, these are put away; what you've ticked is kept, for if you turn it back on.</span> : null}
        </div>
      ) : null}
    </div>
  );
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="font-medium text-fg-strong">{title}</span>
      <ul className="flex list-disc flex-col gap-0.5 pl-4">{children}</ul>
    </div>
  );
}
