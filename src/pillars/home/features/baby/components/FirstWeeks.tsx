import type { Week } from "../../../../../lib/timeline";

const INK = { stroke: "var(--fg-brand)", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const turn = (i: number, of: number) => (i / of) * 2 * Math.PI;
const round = (n: number) => Math.round(n * 10) / 10;

/** The weeks before there's a body to model, drawn flat inside `Womb`: nothing yet in 1 and 2, then the egg, the ball of cells, and the embryo with its open groove. */
export function FirstWeeks({ week }: { week: Week }) {
  if (week === 3) return <Egg />;
  if (week === 4) return <Blastocyst />;
  if (week === 5) return <Embryo />;
  return null;
}

function Egg() {
  return (
    <g {...INK}>
      <circle cx="250" cy="250" r="92" fill="var(--bg-brand-subtle)" strokeOpacity="0.35" strokeWidth="6" />
      <circle cx="250" cy="250" r="82" fill="var(--expecting-page)" />
      <circle cx="236" cy="244" r="25" fill="var(--expecting-accent-to)" />
      <circle cx="276" cy="256" r="17" fill="var(--expecting-accent-from)" />
      {[
        [-24, 118],
        [38, 128],
        [205, 126],
      ].map(([angle, away]) => (
        <g key={angle} transform={`translate(250 250) rotate(${angle}) translate(${away} 0)`}>
          <ellipse rx="8" ry="5" fill="var(--expecting-page)" />
          <path d="M8 0c10-7 16 7 26 0s14-5 20-1" fill="none" />
        </g>
      ))}
    </g>
  );
}

const TENTACLES = Array.from({ length: 22 }, (_, i) => {
  const a = turn(i, 22);
  const long = 28 + Math.sin(i * 7) * 7;
  const p = (r: number, at = a) => `${round(Math.cos(at) * r)} ${round(Math.sin(at) * r)}`;
  return `M${round(250 + Math.cos(a) * 96)} ${round(250 + Math.sin(a) * 96)}q${p(14, a + 0.5)} ${p(long)}`;
});
const SHELL = Array.from({ length: 26 }, (_, i) => [round(250 + Math.cos(turn(i, 26)) * 88), round(250 + Math.sin(turn(i, 26)) * 88)] as const);
/** The cells inside, in the three layers the week's note tells of. */
const CELLS = [
  { fill: "var(--expecting-accent-from)", y: 302, x: 204, count: 6 },
  { fill: "var(--expecting-accent-to)", y: 285, x: 213, count: 5 },
  { fill: "var(--expecting-page)", y: 268, x: 222, count: 4 },
];

function Blastocyst() {
  return (
    <g {...INK}>
      {TENTACLES.map((d) => (
        <path key={d} d={d} fill="none" strokeOpacity="0.4" strokeWidth="7" />
      ))}
      <circle cx="250" cy="250" r="100" fill="var(--expecting-page)" />
      {SHELL.map(([x, y]) => (
        <circle key={`${x} ${y}`} cx={x} cy={y} r="10.5" fill="var(--expecting-accent-soft-to)" />
      ))}
      {CELLS.map(({ fill, x, y, count }) =>
        Array.from({ length: count }, (_, i) => x + i * 18).map((cx) => <circle key={`${cx} ${y}`} cx={cx} cy={y} r="10" fill={fill} />)
      )}
    </g>
  );
}

const GROOVE = "M228 172c10 26 6 44 8 74 1 26 4 48-1 68";

function Embryo() {
  return (
    <g {...INK}>
      <circle cx="306" cy="292" r="50" fill="var(--bg-warning-subtle)" />
      <path
        d="M216 146c34-8 62 14 58 46-3 26-14 40-14 66 0 30 8 52-6 72-10 14-30 12-38-4-10-20-2-46-8-72-6-22-26-34-26-62 0-24 14-41 34-46z"
        fill="var(--expecting-accent-soft-to)"
      />
      <path d={GROOVE} fill="none" strokeWidth="7" strokeOpacity="0.6" />
      <path d={GROOVE} fill="none" stroke="var(--expecting-page)" strokeWidth="3.5" />
    </g>
  );
}
