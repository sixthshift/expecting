import { type RefObject, useEffect, useRef, useState } from "react";
import type { Week } from "../../../../../lib/timeline";
import { nearestModelled } from "../model/travel";
import type { Viewer } from "../model/viewer";

/** Drawn at least this often while it only drifts; every frame while it's growing. */
const IDLE_FRAME_MS = 30;
/** The most pixels across it's drawn at: past this it's work nobody sees. */
const LARGEST = 1200;

export type BabyDrawn = {
  /** Something's on the canvas. */
  shown: boolean;
  /** It can't be drawn here: no WebGL, or its model didn't come. */
  failed: boolean;
  /** The week it's nearest as it grows; null before it's drawn. */
  passing: Week | null;
  /** How grown the placenta is, 0 to 1. */
  placenta: number;
};

/**
 * Draws the baby on `canvas`, growing to `week` through every week between, or
 * straight there for less motion. Only while there's one to draw (`wanted`),
 * and only while it can be seen, so a page scrolled past it does no work.
 */
export function useBaby(canvas: RefObject<HTMLCanvasElement | null>, week: Week, wanted: boolean): BabyDrawn {
  const [drawn, setDrawn] = useState<BabyDrawn>({ shown: false, failed: false, passing: null, placenta: 0 });
  const viewer = useRef<Viewer | null>(null);
  const goal = useRef(week);
  // Once begun it stays, so going back to the first weeks can play down to them.
  const [begun, setBegun] = useState(wanted);
  if (wanted && !begun) setBegun(true);

  useEffect(() => {
    const el = canvas.current;
    if (!el || !begun) return;
    let over = false;
    let frame = 0;
    let seen = true;
    let dirty = true;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fail = () => setDrawn((d) => ({ ...d, failed: true, shown: false }));
    const size = () => {
      const across = el.clientWidth;
      if (across > 0) viewer.current?.resize(Math.min(LARGEST, Math.round(across * Math.min(2, Math.max(1.5, window.devicePixelRatio)))));
      dirty = true;
    };
    const resizing = new ResizeObserver(size);
    const seeing = new IntersectionObserver(([entry]) => {
      seen = entry?.isIntersecting ?? true;
    });

    import("../model/viewer").then(
      ({ Viewer }) => {
        if (over) return;
        try {
          viewer.current = new Viewer(el, fail);
        } catch {
          fail();
          return;
        }
        viewer.current.go(nearestModelled(goal.current), true);
        size();
        resizing.observe(el);
        seeing.observe(el);
        let last = performance.now();
        let time = 0;
        const tick = (now: number) => {
          frame = requestAnimationFrame(tick);
          const v = viewer.current;
          if (!v || !seen) {
            last = now;
            return;
          }
          const due = v.travelling || (!still.matches && now - last >= IDLE_FRAME_MS);
          if (!due && !dirty) return;
          const passed = Math.min(0.05, (now - last) / 1000);
          last = now;
          if (!still.matches) time += passed;
          v.step(passed);
          const at = v.draw(time);
          if (!at) return;
          dirty = false;
          const passing = Math.round(at.at);
          const placenta = Math.round(at.placenta * 50) / 50;
          setDrawn((d) => (d.shown && !d.failed && d.passing === passing && d.placenta === placenta ? d : { shown: true, failed: false, passing, placenta }));
        };
        frame = requestAnimationFrame(tick);
      },
      () => {
        if (!over) fail();
      }
    );
    return () => {
      over = true;
      cancelAnimationFrame(frame);
      resizing.disconnect();
      seeing.disconnect();
      viewer.current?.dispose();
      viewer.current = null;
    };
  }, [canvas, begun]);

  useEffect(() => {
    goal.current = week;
    viewer.current?.go(nearestModelled(week), window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, [week]);

  return drawn;
}
