import { useState } from "react";
import { listsSaves, useListsQuery } from "../../../../../../api/rpc/lists";
import { useSave } from "../../../../../../app/hooks/useSave";
import { newId } from "../../../../../../lib/outbox";
import { takesOwnSections } from "../../../../../../lib/planner/lists/builtIn";
import { isLeft } from "../../../../../../lib/planner/lists/lines";
import { sectionsOf } from "../../../../../../lib/planner/lists/sections";
import { AddOne } from "../../../../components/AddOne";
import { useListPage } from "../../contexts/ListPageContext";
import { useLines } from "../../hooks/useLines";
import { NotNeeded } from "./NotNeeded";
import { SectionCard } from "./SectionCard";

/**
 * A list's sections as cards, flowing down two columns on a desktop (three on
 * a wide one), what's left first; with "just what's left", only that. On the
 * shopping, your own sections after its own, and a new one under them, made
 * with its box open to fill. The not-needed under them.
 */
export function Sections() {
  const { listId, leftOnly, tickedHere } = useListPage();
  const lines = useLines();
  const { data: lists } = useListsQuery();
  const [fresh, setFresh] = useState<string | null>(null);
  const addSection = useSave(listsSaves.addSection);
  const { sections, notNeeded } = sectionsOf(listId, lines, lists.marks, { own: lists.ownSections, stay: tickedHere });
  const marks = lists.marks;
  const shown = sections
    .map((s) => ({
      ...s,
      lines: leftOnly ? s.lines.filter((l) => (!(l.skip && !marks[l.id]?.state) && isLeft(marks[l.id])) || tickedHere.has(l.id)) : s.lines,
    }))
    .filter((s) => s.lines.length > 0 || (s.own && !leftOnly));
  return (
    <div className="flex flex-col gap-4">
      {leftOnly && shown.length === 0 ? <p className="text-fg-normal">All sorted: nothing left to get.</p> : null}
      {shown.length > 0 ? (
        <div className="gap-4 desktop:columns-2 desktop:2xl:columns-3">
          {shown.map((section) => (
            <SectionCard key={section.key ?? "yours"} section={section} fresh={section.key !== null && section.key === fresh} />
          ))}
        </div>
      ) : null}
      {takesOwnSections(listId) && !leftOnly ? (
        <AddOne
          label="A section of your own"
          placeholder="A section of your own: the nursery, the car"
          add="Add section"
          addText
          className="max-w-xl"
          onAdd={(title) => {
            const id = newId();
            addSection({ id, title });
            setFresh(id);
          }}
        />
      ) : null}
      {notNeeded.length > 0 && !leftOnly ? <NotNeeded lines={notNeeded} /> : null}
    </div>
  );
}
