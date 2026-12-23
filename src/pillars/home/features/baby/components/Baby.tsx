import { useNavigate } from "@tanstack/react-router";
import { type PointerEvent, useRef } from "react";
import { WEEKS } from "../../../../../lib/timeline";
import { useHomePage } from "../../../contexts/HomePageContext";
import { useBaby } from "../hooks/useBaby";
import { MODELLED } from "../model/travel";
import { FirstWeeks } from "./FirstWeeks";
import { Womb } from "./Womb";

/** How far across a swipe goes before it's a week. */
const SWIPE = 40;

/**
 * The baby, the week shown: drawn in ink from a model a week, drifting and
 * breathing, and growing from one week to the next through every week between
 * (`useBaby`). A swipe across it is the week after or before, as `WeekStepper`'s
 * steps are. The first five weeks, before there's a body, are drawn flat
 * (`FirstWeeks`). It's about how a baby is that week, never a picture of
 * yours, and decoration: the week's note says it in words, so it's left out for
 * a screen reader. Nothing where it can't be drawn.
 */
export function Baby() {
  const { week, now } = useHomePage();
  const navigate = useNavigate();
  const canvas = useRef<HTMLCanvasElement>(null);
  const from = useRef<number | null>(null);
  const modelled = week !== null && week >= MODELLED.first;
  const { shown, failed, passing, placenta } = useBaby(canvas, week ?? MODELLED.first, modelled);
  if (week === null || (modelled && failed)) return null;

  // Back to the first weeks, it plays down to the earliest model before they're drawn.
  const early = !modelled && (!shown || passing === null || passing <= MODELLED.first);

  function up(e: PointerEvent<HTMLElement>) {
    const moved = from.current === null ? 0 : e.clientX - from.current;
    from.current = null;
    if (week === null || Math.abs(moved) < SWIPE) return;
    const next = week - Math.sign(moved);
    if (next < WEEKS.first || next > WEEKS.last) return;
    // This week is plain `/`, as WeekStepper has it.
    void navigate({ to: "/", search: next === now ? {} : { at: next }, resetScroll: false });
  }

  return (
    <div
      aria-hidden
      className="relative mx-auto aspect-square w-full touch-pan-y select-none mobile:max-w-72 desktop:max-w-md"
      onPointerDown={(e) => {
        from.current = e.clientX;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerUp={up}
      onPointerCancel={() => {
        from.current = null;
      }}
    >
      <Womb placenta={early ? 0 : placenta}>{early ? <FirstWeeks week={week} /> : null}</Womb>
      <div className={`absolute inset-0 transition-opacity duration-(--motion-slow) ${shown && !early ? "" : "opacity-0"}`}>
        <canvas ref={canvas} className="size-full" />
      </div>
      {/* The words are already the week asked for; this counts the ones it's growing through. */}
      {shown && !early && passing !== null && passing !== week ? (
        <span className="absolute bottom-0 left-0 text-sm tabular-nums text-fg-subtle">Week {passing}</span>
      ) : null}
    </div>
  );
}
