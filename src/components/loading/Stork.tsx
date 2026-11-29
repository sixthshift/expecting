import { useId } from "react";
import { STORK, VIEWBOX } from "./storkPaths";

/**
 * A stork flying with a bundle hanging from its bill: one outline (tail, back,
 * nape, a round head, throat, chest), a dot eye and a blush, a wing white at
 * the base and dark at its three rounded fingers. Drawn in the theme's brand
 * colour on the page, the bundle in the accent gradient; it flies by
 * `loading.css`, and holds still, wing up, for less motion.
 */
export function Stork() {
  const id = useId();
  const accent = `${id}-accent`;
  return (
    <svg viewBox={VIEWBOX} className="loading-svg" aria-hidden="true">
      <defs>
        <linearGradient id={accent} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--expecting-accent-from)" />
          <stop offset="1" stopColor="var(--expecting-accent-to)" />
        </linearGradient>
      </defs>
      <g className="stork-body" fill="none" stroke="var(--fg-brand)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d={STORK.legs} />
        <path fill="var(--expecting-page)" d={STORK.body} />
        <ellipse fill="var(--expecting-blush)" stroke="none" opacity="0.9" {...STORK.blush} />
        <circle fill="var(--fg-brand)" stroke="none" {...STORK.eye} />
        <path fill="var(--fg-brand)" d={STORK.bill} />
        <g className="stork-bundle">
          <path d={STORK.knot} />
          <path fill={`url(#${accent})`} d={STORK.bundle} />
          <path stroke="var(--expecting-page)" strokeWidth="1.8" d={STORK.fold} />
        </g>
        <g className="stork-arm">
          <g className="stork-fore">
            <path fill="var(--expecting-page)" d={STORK.wing} />
            <path className="stork-hand" fill="var(--fg-brand)" d={STORK.fingers} />
          </g>
        </g>
      </g>
    </svg>
  );
}
