import { Caption } from "@sixthshift/design-system/caption";
import { ChevronRight } from "lucide-react";
import { useReadsQuery } from "../../../../api/rpc/reads";
import type { Item } from "../../../../content/schema";
import { rangeLabel } from "../../model/labels";
import { Verdict } from "../content/Verdict";
import { ItemLink } from "../itemLink/ItemLink";
import { ReadMark } from "../ReadMark";

/** What a row says on its right, by type: a can-i's verdict, a decision's week, when a moment or payment comes. */
function Meta({ item }: { item: Item }) {
  if (item.verdict) return <Verdict verdict={item.verdict} size="sm" />;
  if (item.decideBy !== null) return <Caption>By week {item.decideBy}</Caption>;
  if (item.type === "moment" || item.type === "payment") return <Caption>{rangeLabel(item)}</Caption>;
  return null;
}

/** Entries as short rows, the title and its answer at a glance, ticked once you've read it: a door's shelf, where many must fit. `list` is what to swipe through from one: the whole shelf, not just this group. */
export function Rows({ items, list = items.map((i) => i.id) }: { items: readonly Item[]; list?: readonly string[] }) {
  const { data: reads } = useReadsQuery();
  return (
    <ul className="flex flex-col divide-y divide-border-subtle overflow-hidden rounded-xl border border-border-subtle bg-bg-normal">
      {items.map((item) => (
        <li key={item.id}>
          <ItemLink
            itemId={item.id}
            list={list}
            className="flex min-h-12 items-center gap-3 px-4 py-2.5 hover:bg-bg-normal-hovered aria-[current=page]:bg-bg-brand-subtle"
          >
            <span className="min-w-0 flex-1 text-fg-strong">{item.title}</span>
            <span className="flex shrink-0 items-center">
              <Meta item={item} />
            </span>
            {reads[item.id] ? <ReadMark /> : null}
            <ChevronRight aria-hidden size={16} className="shrink-0 text-fg-subtle" />
          </ItemLink>
        </li>
      ))}
    </ul>
  );
}
