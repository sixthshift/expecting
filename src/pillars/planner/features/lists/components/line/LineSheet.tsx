import { Button } from "@sixthshift/design-system/button";
import { Select } from "@sixthshift/design-system/select";
import { TextInput } from "@sixthshift/design-system/text-input";
import { ToggleGroup } from "@sixthshift/design-system/toggle-group";
import { ChevronRight } from "lucide-react";
import { type FormEvent, useState } from "react";
import { listsSaves, useListsQuery } from "../../../../../../api/rpc/lists";
import { DetailSheet } from "../../../../../../app/components/DetailSheet";
import { useSave } from "../../../../../../app/hooks/useSave";
import type { Line } from "../../../../../../content/schema";
import { listOf, wordsFor } from "../../../../../../lib/planner/lists/builtIn";
import { HOWS, type How, LINE_STATES, type LineState, type Mark } from "../../../../../../lib/planner/lists/lines";
import { ItemLink } from "../../../../../library/components/itemLink/ItemLink";

const NONE = "none";

/**
 * A line opened: its state in its list's words, how it was got once it is,
 * and a few words. One of your own can be renamed, moved to another section
 * or deleted; a built-in one links to its entry for the why.
 */
export function LineSheet({ line, mark, onClose }: { line: Line; mark: Mark | undefined; onClose: () => void }) {
  const words = wordsFor(line.listId);
  const [state, setState] = useState<LineState | null>(mark?.state ?? null);
  const [how, setHow] = useState<How | null>(mark?.how ?? null);
  const [note, setNote] = useState(mark?.note ?? "");
  const [title, setTitle] = useState(line.title);
  const [section, setSection] = useState(line.section ?? NONE);
  const { data: ownSections } = useListsQuery({ select: (l) => l.ownSections });
  const list = listOf(line.listId);
  const sections = [
    ...Object.entries(list?.sections ?? {}).map(([value, label]) => ({ value, label })),
    ...(list?.ownSections ? ownSections.map((s) => ({ value: s.id, label: s.title })) : []),
    { value: NONE, label: list?.yours ?? "Also" },
  ];
  const markLine = useSave(listsSaves.markLine);
  const changeLine = useSave(listsSaves.changeLine);
  const deleteLine = useSave(listsSaves.deleteLine);
  const own = line.origin === "own";

  function submit(event: FormEvent) {
    event.preventDefault();
    const nextSection = section === NONE ? null : section;
    const nextTitle = title.trim().length > 0 ? title : line.title;
    if (own && (nextTitle.trim() !== line.title || nextSection !== line.section)) changeLine({ id: line.id, title: nextTitle, section: nextSection });
    const next = { state, how: state === "got" ? how : null, note: note.trim() || null };
    if (next.state !== (mark?.state ?? null) || next.how !== (mark?.how ?? null) || next.note !== (mark?.note ?? null)) markLine({ lineId: line.id, ...next });
    onClose();
  }

  function remove() {
    deleteLine({ id: line.id });
    onClose();
  }

  return (
    <DetailSheet title={line.title} label={line.title} onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        {own ? <TextInput value={title} onChange={(e) => setTitle(e.target.value)} aria-label="What it is" maxLength={200} /> : null}
        {own ? <Select aria-label="Which section" options={sections} value={section} onValueChange={setSection} className="w-full" /> : null}
        {line.hint ? <p className="text-sm text-fg-normal">{line.hint}</p> : null}
        <ToggleGroup
          type="single"
          appearance="separate"
          variant="outline"
          intent="brand"
          aria-label="Where it's up to"
          className="flex-wrap"
          value={state ?? NONE}
          onValueChange={(value) => setState(value === "" || value === NONE ? null : (value as LineState))}
          options={[{ value: NONE, label: words.none }, ...LINE_STATES.map((s) => ({ value: s, label: words[s] }))]}
        />
        {state === "got" ? (
          <ToggleGroup
            type="single"
            appearance="separate"
            variant="outline"
            size="sm"
            aria-label="How"
            className="flex-wrap"
            value={how ?? ""}
            onValueChange={(value) => setHow(value === "" ? null : (value as How))}
            options={Object.entries(HOWS).map(([value, label]) => ({ value, label }))}
          />
        ) : null}
        <TextInput
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="A few words, if you want: newborn size, Mum's lending hers"
          aria-label="A few words"
          maxLength={500}
        />
        {line.itemId ? (
          <ItemLink itemId={line.itemId} className="flex min-h-11 w-fit items-center gap-1 text-sm text-fg-subtle hover:text-fg-normal">
            Why, and what to look for
            <ChevronRight aria-hidden size={16} />
          </ItemLink>
        ) : null}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" intent="brand" size="sm">
            Save
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          {own ? (
            <Button type="button" variant="ghost" intent="danger" size="sm" className="ml-auto" onClick={remove}>
              Delete
            </Button>
          ) : null}
        </div>
      </form>
    </DetailSheet>
  );
}
