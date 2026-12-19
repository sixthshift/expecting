// A list's lines by its sections, what's left first, as its page draws it.

import type { Line } from "../../../content/schema";
import { listOf } from "./builtIn";
import type { Mark, OwnSection } from "./lines";

/** Part of a list: a section's key (a built-in one's, one of your own's id, or null for your lines in none), its heading, its lines, and how many are got. */
export type Section = {
  key: string | null;
  title: string;
  /** One of your own, which can be renamed and deleted, and is shown while it's empty, to be filled. */
  own: boolean;
  lines: Line[];
  got: number;
};

/** A line nobody has taken up: your call, or one to skip. */
type Kind = "maybe" | "skip";

/**
 * A list's lines by its sections, in order, each with something in it; then
 * your own sections (on the shopping), oldest first, empty ones too; then
 * your own lines put in none, under its heading for them.
 * In each, one run of lines in three stretches, each yours to decide on:
 * what it asks for (the needed, and a maybe or skip one of you has marked),
 * then the maybes, then the ones to skip. In a stretch, what's left first and
 * what's got after, each by rank, the unranked after; a line ticked in `stay`
 * (during this visit) keeps its place until the next.
 * The not-needed are apart, for the foot.
 */
export function sectionsOf(
  listId: string,
  lines: readonly Line[],
  marks: Readonly<Record<string, Mark>>,
  { own = [], stay = new Set() }: { own?: readonly OwnSection[]; stay?: ReadonlySet<string> } = {}
): { sections: Section[]; notNeeded: Line[] } {
  const on = lines.filter((l) => l.listId === listId);
  const needed = on.filter((l) => marks[l.id]?.state !== "not-needed");
  const list = listOf(listId);
  const ownSections = list?.ownSections ? own : [];
  const known = new Set([...Object.keys(list?.sections ?? {}), ...ownSections.map((s) => s.id)]);
  const sinks = (l: Line) => marks[l.id]?.state === "got" && !stay.has(l.id);
  const section = (key: string | null, title: string, unordered: Line[], isOwn = false): Section => {
    const its = [...unordered].sort(byPlace);
    const kindOf = (l: Line): Kind | null => ((l.skip || l.maybe) && (!marks[l.id]?.state || stay.has(l.id)) ? (l.skip ? "skip" : "maybe") : null);
    const group = (kind: Kind | null) => its.filter((l) => kindOf(l) === kind);
    const inOrder = (group: Line[]) => [...group.filter((l) => !sinks(l)), ...group.filter(sinks)];
    return {
      key,
      title,
      own: isOwn,
      lines: [...inOrder(group(null)), ...inOrder(group("maybe")), ...inOrder(group("skip"))],
      got: its.filter((l) => marks[l.id]?.state === "got").length,
    };
  };
  const sections = Object.entries(list?.sections ?? {}).map(([key, title]) =>
    section(
      key,
      title,
      needed.filter((l) => l.section === key)
    )
  );
  for (const o of ownSections)
    sections.push(
      section(
        o.id,
        o.title,
        needed.filter((l) => l.section === o.id),
        true
      )
    );
  sections.push(
    section(
      null,
      list?.yours ?? "Also",
      needed.filter((l) => l.section === null || !known.has(l.section))
    )
  );
  return { sections: sections.filter((s) => s.own || s.lines.length > 0), notNeeded: on.filter((l) => marks[l.id]?.state === "not-needed") };
}

/** A line's place in its group: by rank, the unranked after (the sort is stable, so the rest keep their order). */
function byPlace(a: Line, b: Line): number {
  return (a.rank ?? 100) - (b.rank ?? 100);
}
