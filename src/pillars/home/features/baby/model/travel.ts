import type { Week } from "../../../../../lib/timeline";

/** The weeks with a model: from when there's a body to make one of. Before that they're drawn (`FirstWeeks`). */
export const MODELLED = { first: 6, last: 42 } as const;

/** The nearest week with a model. */
export const nearestModelled = (week: Week): Week => Math.max(MODELLED.first, Math.min(MODELLED.last, week));

/** Where the baby is on its way from week to week: `at` in weeks and parts of one, `speed` in weeks a second. */
export type Journey = { at: number; to: number; speed: number };

/** The week whose model the step it's in starts from: the lower one, whichever way it's going. */
export function stepFrom(at: number, to: number): Week {
  return to > at ? Math.floor(at) : Math.ceil(at) - 1;
}

/**
 * The journey, `seconds` on. It gathers speed and settles, goes faster the
 * further there is to go, and slower where the baby turns over (`turning`, how
 * far the step turns it, in radians). It never steps over a week: each step's
 * end is stopped at, so every week between is drawn.
 */
export function travel({ at, to, speed }: Journey, seconds: number, turning: number): Journey {
  const left = to - at;
  if (left === 0) return { at, to, speed: 0 };
  const way = Math.sign(left),
    from = stepFrom(at, to),
    edge = way > 0 ? from + 1 : from,
    wanted = Math.min(4, Math.max(0.35, 2.1 * Math.abs(left))),
    faster = speed + (wanted - speed) * Math.min(1, seconds * 5),
    next = at + (way * faster * seconds) / (1 + 0.7 * turning);
  if ((edge - next) * way >= 0.003) return { at: next, to, speed: faster };
  return { at: edge, to, speed: edge === to ? 0 : faster };
}
