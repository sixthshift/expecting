import { Caption } from "@sixthshift/design-system/caption";
import { Card } from "@sixthshift/design-system/card";
import { Muted } from "@sixthshift/design-system/muted";
import { ToggleGroup } from "@sixthshift/design-system/toggle-group";
import { ExternalLink } from "lucide-react";
import { useState } from "react";
import { usePeopleQuery } from "../../../../api/rpc/people";
import { LIKE_SOURCE, type WeekNote as Note, SECTIONS, type Section, sizeLabel } from "../../../../content/weeks";
import { formatDate, type ISODate } from "../../../../lib/dates";
import { capitalise } from "../../../../lib/labels";
import type { Role } from "../../../../lib/people";
import { ItemBody } from "../../../library/components/content/ItemBody";

/** What each of you reads: the baby for both, then your own part. */
const READS: Record<Role, Section[]> = { carrying: ["baby", "body"], partner: ["baby", "partner"] };

/**
 * A week's note: the baby, then the part for whoever is reading, the pregnant
 * parent's body or the partner's. It opens as the person holding this phone,
 * and either of you can flip to read it as the other.
 */
export function WeekNote({
  note,
  showSize = true,
  eyebrow,
}: {
  note: Note;
  /** Off where the size is already said: This week's heading. */
  showSize?: boolean;
  /** The line above the title, "Week 28" unless given: the day by day says "28+0". */
  eyebrow?: string;
}) {
  const { me, people } = usePeopleQuery().data;
  const [reader, setReader] = useState<Role>(me?.role ?? "carrying");
  const size = showSize && note.size ? sizeLabel(note.size) : null;
  const named = (role: Role, fallback: string) => {
    const person = people.find((p) => p.role === role);
    return person ? `For ${person.name}` : fallback;
  };

  return (
    <Card>
      <article aria-labelledby={`note-${note.week}`} className="flex flex-col gap-3">
        <Caption className="font-semibold tracking-widest uppercase">{eyebrow ?? `Week ${note.week}`}</Caption>
        <h3 id={`note-${note.week}`} className="text-lg leading-snug font-display font-semibold text-fg-strong">
          {note.title}
        </h3>
        {size ? <Muted as="p">{capitalise(size)}.</Muted> : null}
        <ToggleGroup
          type="single"
          appearance="segmented"
          size="sm"
          variant="outline"
          intent="brand"
          aria-label="Read the note as"
          className="self-start"
          value={reader}
          onValueChange={(value) => setReader(value as Role)}
          options={[
            { value: "carrying", label: named("carrying", "For the pregnancy") },
            { value: "partner", label: named("partner", "For the partner") },
          ]}
        />
        {READS[reader].map((section) => (
          <section key={section} className="max-w-prose">
            <h4 className="text-sm font-display font-semibold text-fg-brand">{SECTIONS[section]}</h4>
            <ItemBody doc={note.sections[section]} />
          </section>
        ))}
        {note.source ? (
          <Caption as="p" className="flex flex-wrap items-center gap-x-2">
            <a href={note.source.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline">
              {note.source.title}
              <ExternalLink aria-hidden size={12} />
            </a>
            {size && note.size?.source ? (
              <a href={note.size.source.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline">
                {note.size.source.title}
                <ExternalLink aria-hidden size={12} />
              </a>
            ) : null}
            {size && note.size?.like ? (
              <a href={LIKE_SOURCE.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline">
                {LIKE_SOURCE.title}
                <ExternalLink aria-hidden size={12} />
              </a>
            ) : null}
            {note.checked ? <span>checked {formatDate(note.checked as ISODate, { day: "numeric", month: "short", year: "numeric" })}</span> : null}
          </Caption>
        ) : null}
      </article>
    </Card>
  );
}
