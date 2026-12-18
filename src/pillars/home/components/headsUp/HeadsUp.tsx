import { Lightbulb } from "lucide-react";
import { useMemo } from "react";
import { dayReads } from "../../../../content";
import { headsUps } from "../../../../lib/library/home";
import { ItemLink } from "../../../library/components/itemLink/ItemLink";
import { useItems } from "../../../library/hooks/useItems";
import { useHomePage } from "../../contexts/HomePageContext";

/** What the day reads open: a card one of them opens isn't a heads-up too. */
const opened = new Set(dayReads.flatMap((r) => r.read));

/** The week's heads-up: one of the things nobody tells you (`headsUps` in src/lib/library/home.ts), read without opening, and never one the day by day opens. */
export function HeadsUp() {
  const { week } = useHomePage();
  const items = useItems();
  const cards = useMemo(() => headsUps(items, opened), [items]);
  const card = week === null ? undefined : cards.get(week);
  if (!card) return null;
  return (
    <section aria-labelledby="heads-up" className="flex flex-col gap-2">
      <h2 id="heads-up" className="flex items-center gap-2 text-sm font-semibold text-fg-normal">
        <Lightbulb aria-hidden size={16} className="text-fg-brand" />
        Nobody tells you
      </h2>
      <ItemLink itemId={card.id} className="flex flex-col gap-1 rounded-xl border border-border-subtle bg-bg-normal p-4 hover:border-border-normal">
        <span className="font-display text-lg font-semibold text-fg-strong">{card.title}</span>
        {card.summary ? <span className="text-sm text-fg-normal">{card.summary}</span> : null}
      </ItemLink>
    </section>
  );
}
