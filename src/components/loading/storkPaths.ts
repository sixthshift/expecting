/**
 * The stork, as paths: one drawing for everything that shows it. The loader
 * (`Stork`), the logo (`StorkMark`) and the app's icons and favicons
 * (`scripts/icons.ts`, `bun run icons`) all draw from here.
 *
 * Drawn heading right in a box about 100 units across, with round caps and
 * joins at one stroke width. `VIEWBOX` frames it with room for the wing's
 * downstroke; `BIRD_BOX` is the bird alone, for a mark that sits beside words.
 */

export const STORK = {
  /** The two legs, trailing. */
  legs: "M27 55 L 12 58.5 M30 56.2 L 15.5 62",
  /** One outline: tail, back, nape, a round head, throat, chest. */
  body: "M15.5 48.5 C 24 43.5, 40 41, 52 41.5 C 57 41.8, 61.5 38.5, 65 33.5 A 6.3 6.3 0 1 1 72.5 38.4 C 68 41, 64.5 45.5, 60.5 50.2 C 52.5 58, 34 59.5, 24 55 C 20.5 53.3, 17.5 50.8, 15.5 48.5 Z",
  eye: { cx: 72.7, cy: 30.7, r: 1.35 },
  blush: { cx: 71.4, cy: 35.4, rx: 1.9, ry: 1.15 },
  bill: "M76.5 30.4 C 81.5 32, 86.8 34.8, 91.5 38 C 86.5 38.2, 81.3 37, 76.7 35.2 Z",
  /** The cloth's two tied corners, at the bill's tip. */
  knot: "M90 41.5 Q 86.7 40.8 86.3 38.2 M90 41.5 Q 93.3 40.8 93.7 38.2",
  bundle: "M90 41.5 C 84.5 43, 82 47.5, 82 51.2 C 82 56.2, 85.5 58.6, 90 58.6 C 94.5 58.6, 98 56.2, 98 51.2 C 98 47.5, 95.5 43, 90 41.5 Z",
  /** The blanket's turned-down edge across the bundle. */
  fold: "M83.7 48.6 C 87 50.4, 93 50.4, 96.3 48.6",
  /** The wing, up: open at the base, where it meets the back. */
  wing: "M50.5 41.5 C 49 33.5, 43 27, 34 22.5 C 29 19.5, 23 18, 17 18 Q 12.5 21 18.5 23.5 Q 13 27 19.5 29 Q 16 33.5 23.5 33 C 26.5 36.5, 29.5 39.5, 33 42.3",
  /** The dark flight feathers at the wing's end, three rounded fingers. */
  fingers: "M37 26 C 32 22, 25 18, 17 18 Q 12.5 21 18.5 23.5 Q 13 27 19.5 29 Q 16 33.5 23.5 33 C 28 31, 33 28.5, 37 26 Z",
} as const;

/** A square around the bird and its wingbeat, centred on it. */
export const VIEWBOX = "1 -11 108 108";

/** The bird alone, wing up, as a mark beside words. */
export const BIRD_BOX = "9 15 92 50";
