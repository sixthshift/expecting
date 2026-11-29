// Writes the app's icons and favicons from the stork (src/components/loading/storkPaths.ts),
// so the home screen, the tab and the loader are one drawing. Run `bun run icons` after
// changing the stork or the palette; the files in public/ are its output, not edited by hand.
//
//   icon.svg, icon-192.png, icon-512.png  the installed app's icon: the stork, white, on a
//                                         tile from sky 400 to blossom 400, the same for
//                                         everyone whatever the theme
//   icon-maskable-512.png                 the same, full-bleed, the bird smaller to keep within
//                                         the middle 80% a launcher's mask always shows
//   apple-touch-icon.png                  the same, full-bleed: iOS rounds the corners itself
//   favicon*.svg                          the browser tab's, one per theme on its brand colour
//                                         (fg-brand by day): the bird as one solid white shape,
//                                         no lines inside it, which still reads at 16px, where
//                                         the drawn one is too busy (src/lib/theme.ts)
//
// The PNGs are rendered by Playwright's Chromium, already here for e2e.

import { chromium } from "playwright";
import { STORK } from "../src/components/loading/storkPaths";

const palette = await Bun.file(new URL("../src/styles/theme/palette.css", import.meta.url)).text();
function colour(name: string): string {
  const found = palette.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!found?.[1]) throw new Error(`no --color-${name} in palette.css`);
  return found[1];
}

const FROM = colour("sky-400");
const TO = colour("blossom-400");

/** The square the bird sits in: its own box, about 100 units, centred on the bird. */
const BOX = { x: 1, y: -11, size: 108 };
const CENTRE = { x: BOX.x + BOX.size / 2, y: BOX.y + BOX.size / 2 };

type Tile = {
  /** The tile's fill: the icon's gradient, or a flat colour. */
  fill: "gradient" | string;
  /** Corner radius in the box's units; 0 for full-bleed. */
  radius: number;
  /** The bird's size within the tile. */
  scale: number;
  stroke: number;
  /** Drawn in lines, with the eye and the blanket's fold, or as one solid shape for a favicon. */
  look: "line" | "silhouette";
  /** A note for the file, saying what it is. */
  note: string;
};

/** The drawing: white lines, the bird's insides in the tile's own colour so the wing hides the back. */
function line(bg: string, stroke: number): string {
  return `
    <path d="${STORK.legs}"/>
    <path fill="${bg}" d="${STORK.body}"/>
    <circle fill="#fff" stroke="none" cx="${STORK.eye.cx}" cy="${STORK.eye.cy}" r="${STORK.eye.r + 0.25}"/>
    <path fill="#fff" d="${STORK.bill}"/>
    <path d="${STORK.knot}"/>
    <path fill="#fff" d="${STORK.bundle}"/>
    <path stroke="${bg}" stroke-width="${(stroke * 0.7).toFixed(2)}" d="${STORK.fold}"/>
    <path fill="${bg}" d="${STORK.wing}"/>
    <path fill="#fff" d="${STORK.fingers}"/>`;
}

/** The same bird as one white shape: every part filled, nothing drawn inside. */
const SILHOUETTE = `
    <path d="${STORK.legs}"/>
    <path fill="#fff" d="${STORK.body}"/>
    <path fill="#fff" d="${STORK.bill}"/>
    <path d="${STORK.knot}"/>
    <path fill="#fff" d="${STORK.bundle}"/>
    <path fill="#fff" d="${STORK.wing}"/>
    <path fill="#fff" d="${STORK.fingers}"/>`;

function svg({ fill, radius, scale, stroke, look, note }: Tile): string {
  const { x, y, size } = BOX;
  const bg = fill === "gradient" ? "url(#g)" : fill;
  // The gradient is in the tile's own units, so the bird's fills (the tile's colour, to
  // hide what's behind them) line up with the tile exactly.
  const defs =
    fill === "gradient"
      ? `\n  <defs>\n    <linearGradient id="g" gradientUnits="userSpaceOnUse" x1="${x}" y1="${y}" x2="${x + size}" y2="${y + size}">\n      <stop offset="0" stop-color="${FROM}"/>\n      <stop offset="1" stop-color="${TO}"/>\n    </linearGradient>\n  </defs>`
      : "";
  const move = scale === 1 ? "" : ` transform="translate(${CENTRE.x} ${CENTRE.y}) scale(${scale}) translate(${-CENTRE.x} ${-CENTRE.y})"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${size} ${size}">
  <!-- ${note}
       Written by scripts/icons.ts (bun run icons) from src/components/loading/storkPaths.ts. -->${defs}
  <rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${radius}" fill="${bg}"/>
  <g${move} fill="none" stroke="#fff" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">${look === "line" ? line(bg, stroke) : SILHOUETTE}
  </g>
</svg>
`;
}

const ROUNDED = 24.75; // the tile's corners, as the old icon's 5.5 in 24
const icon: Tile = { fill: "gradient", radius: ROUNDED, scale: 1, stroke: 3.8, look: "line", note: "" };
const app = svg({
  ...icon,
  note: "The installed app's icon, the same for everyone whatever the theme: the stork,\n       white on a tile from sky 400 to blossom 400 (src/styles/theme/palette.css).",
});
const fullBleed = (scale: number, note: string) => svg({ ...icon, radius: 0, scale, note });
const favicon = (brand: string, theme: string) =>
  svg({
    fill: colour(brand),
    radius: ROUNDED,
    scale: 1.1,
    stroke: 5,
    look: "silhouette",
    note: `The browser tab's icon while ${theme} is chosen: the stork as one solid shape, white on ${theme}'s\n       fg-brand by day, ${brand} in src/styles/theme/palette.css.`,
  });

const pub = (file: string) => new URL(`../public/${file}`, import.meta.url);
await Bun.write(pub("icon.svg"), app);
await Bun.write(pub("favicon.svg"), favicon("lilac-700", "Baby Purple"));
await Bun.write(pub("favicon-baby-blue.svg"), favicon("sky-700", "Baby Blue"));
await Bun.write(pub("favicon-baby-pink.svg"), favicon("blossom-700", "Baby Pink"));

const pngs: [file: string, size: number, art: string][] = [
  ["icon-192.png", 192, app],
  ["icon-512.png", 512, app],
  ["icon-maskable-512.png", 512, fullBleed(0.78, "The maskable icon: full-bleed, the bird within the middle 80%.")],
  ["apple-touch-icon.png", 180, fullBleed(0.92, "The Apple icon: full-bleed, iOS rounds it.")],
];
const browser = await chromium.launch();
try {
  for (const [file, size, art] of pngs) {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    await page.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${art}`);
    await Bun.write(pub(file), await page.screenshot({ omitBackground: true }));
    await page.close();
  }
} finally {
  await browser.close();
}
console.log("wrote public/icon.svg, the favicons and the icon PNGs");
