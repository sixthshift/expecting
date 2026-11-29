import { useId } from "react";
import { BIRD_BOX, STORK } from "./loading/storkPaths";

/**
 * Expecting's mark beside its name (the desktop's top bar, onboarding): the
 * loader's stork, still, wing up, in the theme's brand colour with the bundle
 * in the accent gradient. Drawn heavier than the loader, to hold at the size
 * of an icon; `height` sets it, the width follows the bird. `surface` is what
 * it sits on, so the bird is filled with it and the wing hides the back behind.
 */
export function StorkMark({ height = 22, surface = "var(--bg-normal)", className }: { height?: number; surface?: string; className?: string }) {
  const id = useId();
  const accent = `${id}-accent`;
  return (
    <svg viewBox={BIRD_BOX} height={height} width={(height * 92) / 50} className={className} aria-hidden="true">
      <defs>
        <linearGradient id={accent} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--expecting-accent-from)" />
          <stop offset="1" stopColor="var(--expecting-accent-to)" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="var(--fg-brand)" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round">
        <path d={STORK.legs} />
        <path fill={surface} d={STORK.body} />
        <path fill="var(--fg-brand)" d={STORK.bill} />
        <path d={STORK.knot} />
        <path fill={`url(#${accent})`} d={STORK.bundle} />
        <path fill={surface} d={STORK.wing} />
        <path fill="var(--fg-brand)" d={STORK.fingers} />
      </g>
    </svg>
  );
}
