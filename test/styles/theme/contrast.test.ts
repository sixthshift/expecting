// Every theme, light and dark, keeps its text readable where it is drawn: the
// semantic tokens resolved as the app gets them (the design system's mapping,
// then base.css and each theme file, through the palette), then
// checked pair by pair at AA — 4.5:1 for body text, 3:1 for UI edges and marks.
// A change to a token mapping, or to the palette under it, can't quietly make
// one of the six unreadable.
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { contrast } from "../../../scripts/palette";

const read = (file: string) => readFileSync(new URL(`../../../src/styles/theme/${file}`, import.meta.url), "utf8");
const mapping = readFileSync(new URL("../../../node_modules/@sixthshift/design-system/src/theming/mapping.css", import.meta.url), "utf8");

const NAMED: Record<string, string> = { white: "#ffffff", black: "#000000" };

/**
 * What <html> gets in one theme and mode, as the app ships it: every rule of
 * the design system's mapping, then the palette, base.css and the theme's own
 * file, whose selector reaches <html> itself (a brand scope or a preview
 * doesn't), later rules winning; then each token followed through its var()s
 * to a hex (the overlay, an rgba, is left out). With a `tone`, what an element
 * carrying `data-brand` that says gets there: its ramp from tones.css, and the
 * brand tokens derived from it again.
 */
function resolve(theme: string, mode: "light" | "dark", tone?: string): Record<string, string> {
  const reaches = new Set([
    ":root",
    `:root[data-theme="${mode}"]`,
    `:root[data-expecting-theme="${theme}"]`,
    `:root[data-theme="${mode}"][data-expecting-theme="${theme}"]`,
    ...(mode === "light" ? [":root:not([data-theme])"] : []),
    ...(tone ? [`:root[data-expecting-theme="${theme}"] [data-brand="${tone}"]`, ":root [data-brand]", `:root[data-theme="${mode}"] [data-brand]`] : []),
  ]);
  const raw: Record<string, string> = {};
  for (const css of [mapping, read("palette.css"), read("base.css"), read(`${theme}.css`), read("tones.css")])
    for (const [, selector, block] of css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g))
      if (selector!.split(",").some((s) => reaches.has(s.trim())))
        for (const [, name, value] of block!.matchAll(/(--[a-z0-9-]+):\s*([^;]+);/g)) raw[name!] = value!.trim();
  const follow = (value: string): string | undefined => {
    if (NAMED[value]) return NAMED[value];
    if (value.startsWith("var(")) return raw[value.slice(4, -1)] && follow(raw[value.slice(4, -1)]!);
    return value;
  };
  const tokens: Record<string, string> = {};
  for (const name of Object.keys(raw)) {
    const hex = follow(raw[name]!);
    if (!name.startsWith("--color-") && hex?.match(/^#[0-9a-f]{6}$/i)) tokens[name] = hex;
  }
  return tokens;
}

// Surfaces: the page and the design system's two, where any text may go.
const SURFACES = ["--expecting-page", "--bg-normal", "--bg-subtle"];
// Tints: panels in a colour. Quiet text on them is fg-normal, not fg-subtle.
const TINTS = [
  "--expecting-accent-soft-from",
  "--expecting-accent-soft-to",
  "--bg-brand-subtle",
  "--bg-success-subtle",
  "--bg-warning-subtle",
  "--bg-danger-subtle",
];
// The coloured top of a page takes every kind of text but the intents'.
const HEADER = ["--fg-strong", "--fg-normal", "--fg-subtle", "--fg-brand"];
// The colours beside the brand (tones.css), each a `data-brand`.
const TONES = ["appointments", "keep", "read", "first", "second", "third"];
const INTENTS = ["brand", "success", "warning", "danger"];
const STATES = ["", "-hovered", "-pressed"];

const BODY: [fg: string, bg: string][] = [
  ...SURFACES.flatMap((bg) =>
    ["--fg-strong", "--fg-normal", "--fg-subtle", "--fg-brand", "--fg-success", "--fg-warning", "--fg-danger"].map((fg) => [fg, bg] as [string, string])
  ),
  ...TINTS.flatMap((bg) => ["--fg-strong", "--fg-normal", "--fg-brand"].map((fg) => [fg, bg] as [string, string])),
  ...HEADER.map((fg) => [fg, "--expecting-header"] as [string, string]),
  ["--expecting-on-chip", "--expecting-chip"],
  ...INTENTS.flatMap((x) => [
    [`--fg-${x}`, `--bg-${x}-subtle`] as [string, string],
    ...STATES.flatMap(
      (s) =>
        [
          [`--fg-on-${x}-subtle${s}`, `--bg-${x}-subtle${s}`],
          [`--fg-on-${x}${s}`, `--bg-${x}${s}`],
          [`--fg-on-${x}-strong${s}`, `--bg-${x}-strong${s}`],
        ] as [string, string][]
    ),
  ]),
  ...STATES.map((s) => [`--fg-on-strong${s}`, `--bg-strong${s}`] as [string, string]),
];

// What a tone changes: its own text, on the surfaces and on its tint, and its fills.
const IN_A_TONE: [fg: string, bg: string][] = [
  ...["--expecting-page", "--bg-normal", "--bg-brand-subtle"].flatMap((bg) => ["--fg-brand", "--fg-subtle"].map((fg) => [fg, bg] as [string, string])),
  ["--fg-on-brand-subtle", "--bg-brand-subtle"],
  ...["--fg-brand", "--fg-strong", "--fg-subtle", "--fg-on-brand-subtle"].map((fg) => [fg, "--bg-brand-subtle-hovered"] as [string, string]),
  ["--fg-on-brand", "--bg-brand"],
  ["--expecting-on-chip", "--expecting-chip"],
];

// UI: the focus ring and the edges and marks that carry meaning — a strong or
// brand border, and the brand's text colour used as a fill (the timeline's
// open windows and its now line, the Planner's steps). Hairlines between
// things (border-subtle, border-normal) only separate, and are left to taste.
const UI: [fg: string, bg: string][] = SURFACES.flatMap((bg) =>
  ["--focus-ring", "--border-strong", "--border-brand", "--fg-brand"].map((fg) => [fg, bg] as [string, string])
);

for (const theme of ["baby-purple", "baby-blue", "baby-pink"]) {
  const [light, dark] = [resolve(theme, "light"), resolve(theme, "dark")];

  for (const [mode, tokens] of [
    ["light", light!],
    ["dark", dark!],
  ] as const) {
    describe(`${theme}, ${mode}`, () => {
      const ratio = (fg: string, bg: string) => {
        expect(tokens[fg], `${fg} is set`).toBeDefined();
        expect(tokens[bg], `${bg} is set`).toBeDefined();
        return contrast(tokens[fg]!, tokens[bg]!);
      };

      test("body text reads at 4.5:1 on every surface it is used on", () => {
        for (const [fg, bg] of BODY) expect(ratio(fg, bg), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
      });

      test("each tone's text reads at 4.5:1 too", () => {
        for (const tone of TONES) {
          const toned = resolve(theme, mode, tone);
          for (const [fg, bg] of IN_A_TONE) expect(contrast(toned[fg]!, toned[bg]!), `${fg} on ${bg}, in ${tone}`).toBeGreaterThanOrEqual(4.5);
        }
      });

      test("the focus ring, and edges and marks that carry meaning, at 3:1", () => {
        for (const [fg, bg] of UI) expect(ratio(fg, bg), `${fg} on ${bg}`).toBeGreaterThanOrEqual(3);
      });
    });
  }
}
