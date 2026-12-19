import { Card } from "@sixthshift/design-system/card";
import type { Section } from "../../../../../../lib/planner/lists/sections";
import { useListPage } from "../../contexts/ListPageContext";
import { AddLine } from "../addLine/AddLine";
import { sectionIcon } from "../icons";
import { ListLine } from "../line/ListLine";
import { OwnSectionTitle } from "../ownSection/OwnSectionTitle";

/**
 * One section of a list as a card: its icon and heading (one of your own's
 * can be renamed and deleted), then its lines, all of them in one run: the
 * ones it asks for first, then the rest, each saying why in its hint, for you
 * to decide on. At its foot, a line of your
 * own added to it (not while it's just what's left: that's for the shop).
 * `fresh`: a section of your own just made, its box open to fill.
 */
export function SectionCard({ section, fresh = false }: { section: Section; fresh?: boolean }) {
  const { listId, leftOnly } = useListPage();
  const Icon = sectionIcon(section.key);
  return (
    <Card size="md" className="mb-4 flex break-inside-avoid flex-col">
      <section aria-label={section.title} className="flex flex-col">
        {section.own && section.key ? (
          <OwnSectionTitle id={section.key} title={section.title} />
        ) : (
          <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold text-fg-strong">
            <Icon aria-hidden size={16} className="shrink-0 text-fg-brand" />
            {section.title}
          </h2>
        )}
        {section.own && section.lines.length === 0 && !fresh ? <p className="py-2 text-sm text-fg-subtle">Nothing in it yet.</p> : null}
        {section.lines.map((line) => (
          <ListLine key={line.id} line={line} />
        ))}
        {leftOnly ? null : <AddLine listId={listId} section={section.key} name={section.title} open={fresh} />}
      </section>
    </Card>
  );
}
