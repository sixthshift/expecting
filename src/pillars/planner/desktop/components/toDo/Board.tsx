import { Button } from "@sixthshift/design-system/button";
import { Caption } from "@sixthshift/design-system/caption";
import { cn } from "@sixthshift/design-system/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";

/**
 * A board: columns side by side, each at least wide enough to read a task in
 * (17rem), sharing what's left; past the width of the page, it scrolls
 * sideways rather than squeezing them, a column at a time. Where there's
 * more off an edge, the edge fades, and a button above says how many and
 * moves a column,
 * since a mouse can't easily scroll sideways and a cut-off column looks like
 * the last.
 */
export function Board({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [off, setOff] = useState({ before: 0, after: 0 });

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const from = el.scrollLeft;
    const to = from + el.clientWidth;
    const columns = [...el.children] as HTMLElement[];
    const mid = (c: HTMLElement) => c.offsetLeft - el.offsetLeft + c.offsetWidth / 2;
    const before = columns.filter((c) => mid(c) < from).length;
    const after = columns.filter((c) => mid(c) > to).length;
    setOff((was) => (was.before === before && was.after === after ? was : { before, after }));
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    measure();
    const seen = new ResizeObserver(measure);
    seen.observe(el);
    el.addEventListener("scroll", measure, { passive: true });
    return () => {
      seen.disconnect();
      el.removeEventListener("scroll", measure);
    };
  }, [measure]);
  // Columns come and go (a filter, a tick): measure again after each render.
  useEffect(measure);

  const move = (by: 1 | -1) => {
    const el = ref.current;
    const column = el?.firstElementChild as HTMLElement | null;
    if (el && column) el.scrollBy({ left: by * (column.offsetWidth + 12), behavior: "smooth" });
  };

  const fade = `linear-gradient(to right, ${off.before ? "transparent, black 1.5rem" : "black"}, ${off.after ? "black calc(100% - 3rem), transparent" : "black"})`;
  return (
    <div className="flex flex-col gap-1">
      {off.before || off.after ? (
        <div className="flex items-center justify-between">
          {off.before > 0 ? (
            <Button variant="ghost" size="sm" aria-label={`Back a column: ${off.before} before`} onClick={() => move(-1)}>
              <ChevronLeft aria-hidden size={16} />
              {off.before} before
            </Button>
          ) : (
            <span />
          )}
          {off.after > 0 ? (
            <Button variant="outline" size="sm" aria-label={`On a column: ${off.after} more`} onClick={() => move(1)}>
              {off.after} more
              <ChevronRight aria-hidden size={16} />
            </Button>
          ) : null}
        </div>
      ) : null}
      <section
        ref={ref}
        aria-label={label}
        className="grid snap-x snap-mandatory auto-cols-[minmax(17rem,1fr)] grid-flow-col items-start gap-3 overflow-x-auto pb-2"
        style={off.before || off.after ? { maskImage: fade, WebkitMaskImage: fade } : undefined}
      >
        {children}
      </section>
    </div>
  );
}

/** A board's column: its title and how many, a few words under them, then its cards. */
export function Column({
  id,
  title,
  count,
  aside,
  late = false,
  children,
}: {
  id: string;
  title: string;
  count: number;
  aside?: ReactNode;
  late?: boolean;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="flex min-w-0 snap-start flex-col gap-2 rounded-xl bg-bg-subtle p-2">
      <div className="flex flex-col px-1 pt-1">
        <h3 id={id} className={cn("flex items-baseline gap-2 text-sm font-semibold", late ? "text-fg-danger" : "text-fg-normal")}>
          {title}
          <span className="font-normal text-fg-subtle">{count}</span>
        </h3>
        {aside ? <Caption>{aside}</Caption> : null}
      </div>
      {children}
    </section>
  );
}
