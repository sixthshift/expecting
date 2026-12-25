// Generates src/styles/theme/palette.css: a 50–950 scale for every colour family the
// three Expecting themes paint with, from a hue and a chroma each.
//
//   bun run palette
//
// Each family is a hue and a chroma: how much colour it has. The rest of the
// scale is built from those in OKLCH, so steps are perceptually even and keep
// the hue. The colours are dusty on purpose, and lean warm: wool, clay, honey,
// lamplight. A chroma much past 0.08 starts to read as a crayon. To rework the
// colours, change the spec below and rerun.
//
// It also prints a contrast report: which steps can carry text on white, and
// which can take white text — the pastels themselves cannot — and, for the dark
// mode, which steps carry text on the dark page and a dark surface, and which
// fills take dark text.

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
type Step = (typeof STEPS)[number];

/** OKLCH lightness of each step: Tailwind's own ladder, roughly. */
const LIGHTNESS: Record<Step, number> = {
  50: 0.975,
  100: 0.945,
  200: 0.895,
  300: 0.825,
  400: 0.735,
  500: 0.635,
  600: 0.54,
  700: 0.46,
  800: 0.38,
  900: 0.3,
  950: 0.22,
};

/** `glow`: how much lighter its pastels (200 to 400) are than the ladder, for a yellow, which goes to mustard at the lightness that suits a blue. */
type Spec = { note: string; hue: number; chroma: number; glow?: number };

const FAMILIES: Record<string, Spec> = {
  oat: { note: "neutral: oat by day, cocoa by night, so it's warm under every theme", hue: 58, chroma: 0.016 },
  heather: { note: "a greyed purple: Baby Purple's brand", hue: 307, chroma: 0.058 },
  dusk: { note: "a dusty blue: Baby Blue's brand, Baby Purple's appointments", hue: 236, chroma: 0.052 },
  rose: { note: "a dusty pink: Baby Pink's brand", hue: 14, chroma: 0.068 },
  mauve: { note: "between rose and heather: Baby Pink's appointments", hue: 335, chroma: 0.042 },
  sage: { note: "a grey green: Baby Blue's appointments, Baby Pink's keepsakes", hue: 135, chroma: 0.045 },
  clay: { note: "terracotta, paled: keepsakes in Baby Purple and Baby Blue", hue: 46, chroma: 0.072 },
  honey: { note: "a soft gold: reading, in every theme", hue: 82, chroma: 0.078, glow: 0.035 },
  iris: { note: "a blue going purple: Baby Blue's third trimester", hue: 288, chroma: 0.045 },
  sea: { note: "success: a sea green", hue: 168, chroma: 0.07 },
  peach: { note: "warning: an apricot, stronger than clay or honey", hue: 62, chroma: 0.1 },
  cherry: { note: "danger: a deep rose-red, clearly apart from rose", hue: 20, chroma: 0.15 },
};

// --- OKLCH <-> sRGB (Björn Ottosson's OKLab) ---------------------------------

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const fromLinear = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

function hexToRgb(hex: string): [number, number, number] {
  const n = Number.parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function rgbToHex([r, g, b]: [number, number, number]): string {
  return `#${[r, g, b]
    .map((c) =>
      Math.round(Math.min(1, Math.max(0, c)) * 255)
        .toString(16)
        .padStart(2, "0")
    )
    .join("")}`;
}

/** OKLCH to linear-free sRGB, or null when the colour is outside sRGB. */
function oklchToRgb(L: number, c: number, h: number): [number, number, number] | null {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  if (rgb.some((v) => v < -0.0005 || v > 1.0005)) return null;
  return rgb.map(fromLinear) as [number, number, number];
}

/** The most saturated in-gamut colour at this lightness and hue, up to `c`. */
function inGamut(L: number, c: number, h: number): string {
  let lo = 0;
  let hi = c;
  if (oklchToRgb(L, hi, h)) return rgbToHex(oklchToRgb(L, hi, h)!);
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2;
    if (oklchToRgb(L, mid, h)) lo = mid;
    else hi = mid;
  }
  return rgbToHex(oklchToRgb(L, lo, h)!);
}

/**
 * Chroma along the scale: the family's own around 300, fuller through the
 * middle and darker steps (a pastel's deep shade should still read as its
 * colour, not as grey), and tapering at the pale and dark ends.
 */
function chromaAt(L: number, base: number): number {
  const lift = 1 + 0.6 * Math.exp(-(((L - 0.55) / 0.18) ** 2));
  const taper = L > 0.85 ? 0.24 + (0.975 - L) * 4 : L < 0.3 ? 0.65 + (L - 0.22) * 4 : 1;
  return base * lift * Math.min(1, taper);
}

function scale({ hue, chroma, glow = 0 }: Spec): Record<Step, string> {
  const at = (s: Step) => LIGHTNESS[s] + (s >= 200 && s <= 400 ? glow : 0);
  return Object.fromEntries(STEPS.map((s) => [s, inGamut(at(s), chromaAt(LIGHTNESS[s], chroma), hue)])) as Record<Step, string>;
}

// --- contrast -----------------------------------------------------------------

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map(toLinear) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p) as [number, number];
  return (x + 0.05) / (y + 0.05);
}

// --- output -------------------------------------------------------------------

if (import.meta.main) {
  const families = Object.entries(FAMILIES).map(([name, spec]) => ({ name, spec, steps: scale(spec) }));

  const css = [
    "/*",
    " * Expecting — the palette. Generated by scripts/palette.ts (`bun run palette`);",
    " * edit the spec there, not this file. The themes name these ramps by role",
    " * (base.css, baby-*.css), and the design system derives its semantic tokens",
    " * from those. Not API for components: they read semantic tokens only.",
    " */",
    "",
    ":root {",
    ...families.flatMap(({ name, spec, steps }) => ["", `  /* ${name}: ${spec.note} */`, ...STEPS.map((s) => `  --color-${name}-${s}: ${steps[s]};`)]),
    "}",
    "",
  ].join("\n");

  await Bun.write(new URL("../src/styles/theme/palette.css", import.meta.url), css);
  console.log("wrote src/styles/theme/palette.css\n");

  console.log("contrast (AA body text needs 4.5, large text and UI 3):");
  for (const { name, steps } of families) {
    const onWhite = STEPS.filter((s) => contrast(steps[s], "#ffffff") >= 4.5);
    console.log(
      `  ${name.padEnd(8)} text on white from ${onWhite[0] ?? "—"}; white text on ${onWhite[0] ?? "—"}+ · 300 vs white ${contrast(steps[300], "#ffffff").toFixed(2)}`
    );
  }

  // The dark mode's ground: oat-950 is as dark as the page gets in the
  // palette (each theme's page is a touch darker), oat-900 the surface on it.
  const oat = families.find((f) => f.name === "oat")!.steps;
  const upTo = (steps: Record<Step, string>, on: string) => STEPS.filter((s) => contrast(steps[s], on) >= 4.5).at(-1) ?? "—";
  console.log("\nin the dark (page oat-950, surface oat-900):");
  for (const { name, steps } of families) {
    const darkText = STEPS.filter((s) => contrast(steps[s], oat[950]) >= 4.5);
    console.log(
      `  ${name.padEnd(8)} text on the page up to ${upTo(steps, oat[950])}, on a surface up to ${upTo(steps, oat[900])}; dark text on ${darkText.at(-1) ?? "—"} and lighter · 400 vs oat-950 ${contrast(steps[400], oat[950]).toFixed(2)}`
    );
  }
}
