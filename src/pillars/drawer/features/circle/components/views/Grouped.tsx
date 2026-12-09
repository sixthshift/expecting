import { Card } from "@sixthshift/design-system/card";
import { Muted } from "@sixthshift/design-system/muted";
import type { CirclePerson, groupsOf, View } from "../../../../../../lib/drawer/circle";
import { PersonRow } from "../person/PersonRow";

/** Your people in the view's groups, a card each with its heading and how many; or, with nobody yet, how to start. */
export function Grouped({
  people,
  groups,
  view,
  meta,
}: {
  people: readonly CirclePerson[];
  groups: ReturnType<typeof groupsOf>;
  view: View;
  meta?: (p: CirclePerson) => string;
}) {
  if (people.length === 0) return <Muted as="p">Nobody yet. Add someone below.</Muted>;
  return (
    <div className="flex flex-col gap-4">
      {groups.map((g) => (
        <section key={g.key} aria-label={g.title}>
          <Card size="md" className="flex flex-col">
            <h2 className="mb-1 flex items-baseline gap-2 font-display text-lg font-semibold text-fg-strong">
              {g.title}
              <Muted className="font-sans font-normal">{g.people.length}</Muted>
            </h2>
            {g.people.map((p) => (
              <PersonRow key={p.id} person={p} view={view} meta={meta?.(p)} />
            ))}
          </Card>
        </section>
      ))}
    </div>
  );
}
