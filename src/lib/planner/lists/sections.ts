// A list's lines by its sections, what's left first, as its page draws it.

import type { Line } from "../../../content/schema";
import { listOf } from "./builtIn";
import type { Mark } from "./lines";

/** Part of a list: a section's heading (null for your own list, which has none), its lines, and how many are got. */
export type Section = {
  key: string | null;
  title: string | null;
  lines: Line[];
  got: number;
  /** The lines under "Maybe" and "You can skip these", by id: the rest are the ones it asks for. */
  kind: Record<string, Kind>;
};

/** A line nobody has taken up: your call, or one to skip. */
export type Kind = "maybe" | "skip";

/**
 * A list's lines by its sections, in order, each with something in it; then
 * your own put in none, under its heading for them (none on a list of your own).
 * In each, three groups: what it asks for (the needed, and a maybe or skip
 * one of you has marked), then the maybes, then the
 * ones to skip. In a group, what's left first and what's got after, each by
 * rank, the unranked after; a line ticked in `stay` (during this visit)
 * keeps its place and its group until the next.
 * The not-needed are apart, for the foot.
 */
export function sectionsOf(
  listId: string,
  lines: readonly Line[],
  marks: Readonly<Record<string, Mark>>,
  stay: ReadonlySet<string> = new Set()
): { sections: Section[]; notNeeded: Line[] } {
  const on = lines.filter((l) => l.listId === listId);
  const needed = on.filter((l) => marks[l.id]?.state !== "not-needed");
  const list = listOf(listId);
  const sinks = (l: Line) => marks[l.id]?.state === "got" && !stay.has(l.id);
  const section = (key: string | null, title: string | null, unordered: Line[]): Section => {
    const its = [...unordered].sort(byPlace);
    const kindOf = (l: Line): Kind | null => ((l.skip || l.maybe) && (!marks[l.id]?.state || stay.has(l.id)) ? (l.skip ? "skip" : "maybe") : null);
    const group = (kind: Kind | null) => its.filter((l) => kindOf(l) === kind);
    const inOrder = (group: Line[]) => [...group.filter((l) => !sinks(l)), ...group.filter(sinks)];
    return {
      key,
      title,
      lines: [...inOrder(group(null)), ...inOrder(group("maybe")), ...inOrder(group("skip"))],
      got: its.filter((l) => marks[l.id]?.state === "got").length,
      kind: Object.fromEntries(
        its.flatMap((l): [string, Kind][] => {
          const kind = kindOf(l);
          return kind ? [[l.id, kind]] : [];
        })
      ),
    };
  };
  const sections = Object.entries(list?.sections ?? {}).map(([key, title]) =>
    section(
      key,
      title,
      needed.filter((l) => l.section === key)
    )
  );
  sections.push(
    section(
      null,
      list?.yours ?? null,
      needed.filter((l) => l.section === null || !(list && l.section in list.sections))
    )
  );
  return { sections: sections.filter((s) => s.lines.length > 0), notNeeded: on.filter((l) => marks[l.id]?.state === "not-needed") };
}

/** A line's place in its group: by rank, the unranked after (the sort is stable, so the rest keep their order). */
function byPlace(a: Line, b: Line): number {
  return (a.rank ?? 100) - (b.rank ?? 100);
}
