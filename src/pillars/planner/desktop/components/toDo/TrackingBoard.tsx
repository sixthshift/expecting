import { Caption } from "@sixthshift/design-system/caption";
import { Card } from "@sixthshift/design-system/card";
import { Muted } from "@sixthshift/design-system/muted";
import { useChecklistQuery } from "../../../../../api/rpc/checklist";
import { extra } from "../../../../../app/features/settings/model/extras";
import type { ByTracking, Card as EntryCard, OnBecause } from "../../../../../lib/planner/views";
import { ItemLink } from "../../../../library/components/itemLink/ItemLink";
import { Fold } from "../../../components/Fold";
import { CouldAdd } from "../../../components/toDo/views/CouldAdd";
import { ToDoRow } from "../../../components/toDo/views/ToDoRow";
import { NotForUsRow } from "../../../features/tasks/components/track/NotForUs";
import { TrackButton } from "../../../features/tasks/components/track/TrackButton";
import { Board, Column } from "./Board";

const COLUMNS: { because: OnBecause; title: string }[] = [
  { because: "core", title: "On from the start" },
  { because: "extra", title: "From your extras" },
  { because: "added", title: "You added" },
];

/**
 * Tracking on a desktop: why each entry is on To do, a column each (on from
 * the start, from an extra, added by you), and what you could add beside
 * them, with what was taken off folded at its foot. Each entry a card of
 * what's left to do in it.
 */
export function TrackingBoard({ tracking }: { tracking: ByTracking }) {
  return (
    <>
      <Muted as="p" className="max-w-prose">
        To do starts with what costs you if it's missed, and each extra's part once it's on. Add what's for you; take off what isn't.
      </Muted>
      <Board label="What's on To do, and why">
        {COLUMNS.map(({ because, title }) => {
          const cards = tracking.on.filter((c) => c.because === because);
          return cards.length === 0 ? null : (
            <Column key={because} id={`todo-${because}`} title={title} count={cards.length} aside="by what's next">
              {cards.map((card) => (
                <EntryCardView key={card.item.id} card={card} />
              ))}
            </Column>
          );
        })}
        <Column id="todo-offers" title="You could add" count={tracking.offers.length}>
          {tracking.offers.length === 0 ? (
            <Muted as="p" className="px-1">
              Nothing else for now.
            </Muted>
          ) : null}
          {tracking.offers.map((entry) => (
            <CouldAdd key={entry.item.id} entry={entry} card />
          ))}
          {tracking.stopped.length > 0 ? (
            <Fold title="Taken off" count={tracking.stopped.length} folded>
              <div className="flex flex-col gap-2">
                {tracking.stopped.map((entry) => (
                  <CouldAdd key={entry.item.id} entry={entry} card />
                ))}
              </div>
            </Fold>
          ) : null}
        </Column>
      </Board>
    </>
  );
}

/** One entry on To do: its title to read it, which extra or what's next, Take off; what's left to do in it, how many are done, and those not for us. */
function EntryCardView({ card }: { card: EntryCard }) {
  const { data: ticks } = useChecklistQuery({ select: (c) => c.ticks });
  const left = card.tasks.filter((t) => !ticks[t.id]);
  const done = card.tasks.length - left.length;
  const from = card.because === "extra" ? `${extra(card.item.extra ?? "")?.name ?? "An extra"} · ` : "";
  return (
    <Card className="flex flex-col gap-0.5 p-0">
      <div className="flex items-center gap-2 px-3 pt-2">
        <ItemLink itemId={card.item.id} className="flex-1 font-semibold text-fg-strong hover:underline">
          {card.item.title}
        </ItemLink>
        <TrackButton item={card.item} />
      </div>
      <Caption as="p" className="px-3">
        {from}
        {card.next === null ? "all done" : `next by week ${card.next}`}
        {done > 0 && left.length > 0 ? ` · ${done} done` : ""}
      </Caption>
      {left.map((task) => (
        <ToDoRow key={task.id} task={task} narrow />
      ))}
      {card.skipped.length > 0 ? (
        <div className="flex flex-col px-3 pb-1">
          {card.skipped.map((task) => (
            <NotForUsRow key={task.id} task={task} />
          ))}
        </div>
      ) : null}
      {left.length === 0 ? <span className="pb-2" /> : null}
    </Card>
  );
}
