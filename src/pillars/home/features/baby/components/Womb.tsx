import type { ReactNode } from "react";

const WALL = "M250 14C372 10 474 98 482 232C490 366 392 484 262 488C126 492 22 398 17 258C12 118 122 18 250 14Z";
/** The layers inside the wall, how far in and how fine. */
const LAYERS = [
  [0.972, 1],
  [0.95, 0.8],
  [0.934, 0.6],
] as const;

/**
 * Where the baby is: a soft round, lit warm in the middle and the theme's colour at its wall, the placenta on its
 * wall where the cord lands (`placenta`, how grown, 0 to 1; which wall is
 * different for everyone). What's drawn in it goes inside, in its 500 × 500.
 */
export function Womb({ placenta, children }: { placenta: number; children?: ReactNode }) {
  return (
    <svg viewBox="0 0 500 500" aria-hidden className="absolute inset-0 size-full">
      <defs>
        <radialGradient id="womb" cx="44%" cy="40%" r="64%">
          <stop offset="0.1" stopColor="var(--expecting-glow)" />
          <stop offset="1" stopColor="var(--expecting-glow-edge)" />
        </radialGradient>
        <clipPath id="womb-wall">
          <path d={WALL} />
        </clipPath>
      </defs>
      <path d={WALL} fill="url(#womb)" stroke="var(--fg-brand)" strokeWidth="1.6" />
      {LAYERS.map(([scale, width]) => (
        <path
          key={scale}
          d={WALL}
          fill="none"
          stroke="var(--fg-brand)"
          strokeOpacity="0.4"
          strokeWidth={width}
          transform={`translate(250 250) scale(${scale}) translate(-250 -250)`}
        />
      ))}
      {placenta > 0 ? (
        <g clipPath="url(#womb-wall)">
          <g transform={`translate(482 300) scale(${placenta}) translate(-482 -300)`} stroke="var(--fg-brand)" strokeOpacity="0.6">
            <path
              d="M480 196C462 210 446 244 444 290C442 336 446 372 456 392C466 372 474 344 479 312C484 278 485 232 480 196Z"
              fill="var(--expecting-blush)"
              fillOpacity="0.55"
              strokeWidth="1.2"
            />
            <path d="M466 232C458 262 455 300 458 350M474 226C468 262 466 300 467 336" fill="none" strokeOpacity="0.35" />
          </g>
        </g>
      ) : null}
      {children}
    </svg>
  );
}
