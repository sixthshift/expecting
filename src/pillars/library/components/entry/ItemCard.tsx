import { Badge } from "@sixthshift/design-system/badge";
import { Caption } from "@sixthshift/design-system/caption";
import { Card } from "@sixthshift/design-system/card";
import { Muted } from "@sixthshift/design-system/muted";
import { CalendarClock } from "lucide-react";
import { TOPICS, TYPE_LABELS } from "../../../../content/schema";
import { EntryToDo } from "../../../planner/features/tasks/components/track/EntryToDo";
import { useEntry, useLibraryItemPage } from "../../contexts/LibraryItemPageContext";
import { rangeLabel } from "../../model/labels";
import { Verdict } from "../content/Verdict";
import { Body } from "./Body";
import { Sources } from "./Sources";

/**
 * An item in full, on its own page (its title the page's h1), drawn by its type: the question it answers and the answer
 * (a can-i's verdict), why it matters, what to do about it, then the detail —
 * a symptom's levels as triage, most urgent first — and its sources.
 */
export function ItemCard() {
  const { item } = useEntry();
  const { Title } = useLibraryItemPage();
  const short = item.type === "card" || item.type === "term";
  return (
    <Card id={`item-${item.id}`} className="relative scroll-mt-4 overflow-hidden">
      {/* A card, one of the things nobody tells you, wears the theme's colours along its top. */}
      {item.type === "card" ? (
        <div aria-hidden className="absolute inset-x-0 top-0 h-1.5 bg-linear-to-r from-(--expecting-accent-from) to-(--expecting-accent-to)" />
      ) : null}
      <article className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {TYPE_LABELS[item.type] ? (
            <Badge size="sm" variant="soft" intent={item.type === "card" ? "brand" : "neutral"}>
              {TYPE_LABELS[item.type]}
            </Badge>
          ) : null}
          <Badge size="sm" variant="outline">
            {TOPICS[item.topic]}
          </Badge>
          {item.surprise && item.type !== "card" ? (
            <Badge size="sm" variant="soft" intent="brand">
              Nobody tells you
            </Badge>
          ) : null}
          <Caption className="ml-auto">{rangeLabel(item)}</Caption>
        </div>
        <div className="flex flex-col gap-1">
          {item.ask ? (
            <Muted as="p" className="italic">
              “{item.ask}”
            </Muted>
          ) : null}
          <Title className={`leading-snug font-display font-semibold text-fg-strong ${short ? "text-2xl" : "text-xl"}`}>{item.title}</Title>
          {item.type === "term" && item.aliases.length > 0 ? <Muted as="p">Also called {item.aliases.join(", ")}</Muted> : null}
        </div>
        {item.verdict ? <Verdict verdict={item.verdict} /> : null}
        {item.decideBy !== null ? (
          <p className="flex items-center gap-2 text-sm font-medium text-fg-strong">
            <CalendarClock aria-hidden size={16} className="text-fg-brand" /> Decide by week {item.decideBy}
          </p>
        ) : null}
        {/* A card or a term is its body; anything longer leads with why it matters. */}
        {item.summary && !short ? <p className="max-w-prose text-fg-normal">{item.summary}</p> : null}
        {/* What to do first, then why. */}
        <EntryToDo item={item} />
        <Body />
        <Sources />
      </article>
    </Card>
  );
}
