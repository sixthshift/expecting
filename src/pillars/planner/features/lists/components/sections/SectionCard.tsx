import { Card } from "@sixthshift/design-system/card";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";
import type { Line } from "../../../../../../content/schema";
import type { Kind, Section } from "../../../../../../lib/planner/lists/sections";
import { useListPage } from "../../contexts/ListPageContext";
import { sectionIcon } from "../icons";
import { ListLine } from "../line/ListLine";

const KINDS: Record<Kind, string> = { maybe: "Maybe", skip: "You can skip these" };

/**
 * One section of a list as a card: its icon and heading, then the lines it
 * asks for. Under them, folded, the maybes and the ones to skip: each fold
 * names what's in it, so you know of them without scrolling past them.
 */
export function SectionCard({ section }: { section: Section }) {
  const { listId } = useListPage();
  const Icon = sectionIcon(listId, section.key);
  const of = (kind: Kind | undefined) => section.lines.filter((l) => section.kind[l.id] === kind);
  return (
    <Card size="md" className="mb-4 flex break-inside-avoid flex-col">
      <section aria-label={section.title ?? undefined} className="flex flex-col">
        {section.title ? (
          <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold text-fg-strong">
            {Icon ? <Icon aria-hidden size={16} className="text-fg-brand" /> : null}
            <span className="flex-1">{section.title}</span>
          </h2>
        ) : null}
        {of(undefined).map((line) => (
          <ListLine key={line.id} line={line} />
        ))}
        {(["maybe", "skip"] as const).map((kind) => (
          <Fold key={kind} title={KINDS[kind]} lines={of(kind)} />
        ))}
      </section>
    </Card>
  );
}

/** A group of a section's lines, folded: its name, how many, and while shut, what they are. */
function Fold({ title, lines }: { title: string; lines: Line[] }) {
  const [open, setOpen] = useState(false);
  if (lines.length === 0) return null;
  return (
    <div className="flex flex-col border-t border-border-subtle first:border-t-0">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((s) => !s)}
        className="flex min-h-11 items-center gap-1 py-2 text-left text-sm text-fg-subtle hover:text-fg-normal"
      >
        {open ? <ChevronDown aria-hidden size={16} className="shrink-0" /> : <ChevronRight aria-hidden size={16} className="shrink-0" />}
        <span className="min-w-0 flex-1">
          <span className="font-semibold">
            {title} ({lines.length})
          </span>
          {open ? null : <span className="line-clamp-2 text-xs">{lines.map((l) => l.title).join(" · ")}</span>}
        </span>
      </button>
      {open ? lines.map((line) => <ListLine key={line.id} line={line} />) : null}
    </div>
  );
}
