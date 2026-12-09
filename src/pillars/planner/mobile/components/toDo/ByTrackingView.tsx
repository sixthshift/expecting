import { Caption } from "@sixthshift/design-system/caption";
import { Card } from "@sixthshift/design-system/card";
import { Muted } from "@sixthshift/design-system/muted";
import { extra } from "../../../../../app/features/settings/model/extras";
import type { Item } from "../../../../../content/schema";
import type { ByTracking, Card as EntryCard, OnBecause } from "../../../../../lib/planner/views";
import { ItemLink } from "../../../../library/components/itemLink/ItemLink";
import { Fold } from "../../../components/Fold";
import { CouldAdd } from "../../../components/toDo/views/CouldAdd";
import { ToDoRow } from "../../../components/toDo/views/ToDoRow";
import { NotForUsRow } from "../../../features/tasks/components/track/NotForUs";
import { TrackButton } from "../../../features/tasks/components/track/TrackButton";

/**
 * Tracking: the entries on To do, a card each with its tasks, why it's on
 * and Take off; then what you could add, and what was taken off to put back.
 * The one view for managing To do rather than doing it.
 */
export function ByTrackingView({ tracking }: { tracking: ByTracking }) {
  return (
    <>
      <Muted as="p" className="max-w-prose">
        To do starts with what costs you if it's missed, and each extra's part once it's on. Add what's for you; take off what isn't.
      </Muted>
      <section aria-labelledby="todo-on" className="flex flex-col gap-2">
        <h3 id="todo-on" className="flex items-baseline gap-2 text-sm font-semibold text-fg-normal">
          On your To do <span className="font-normal text-fg-subtle">{tracking.on.length}</span>
          <Caption className="ml-auto font-normal">by what's next</Caption>
        </h3>
        {tracking.on.length === 0 ? <Muted as="p">Nothing here is for just one of you yet.</Muted> : null}
        <div className="flex flex-col gap-3">
          {tracking.on.map((card) => (
            <EntryCardView key={card.item.id} card={card} />
          ))}
        </div>
      </section>
      {tracking.offers.length > 0 ? (
        <section aria-labelledby="todo-offers" className="flex flex-col gap-2">
          <h3 id="todo-offers" className="flex items-baseline gap-2 text-sm font-semibold text-fg-normal">
            You could add <span className="font-normal text-fg-subtle">{tracking.offers.length}</span>
          </h3>
          <div className="flex flex-col overflow-hidden rounded-xl border border-dashed border-border-normal">
            {tracking.offers.map((entry) => (
              <CouldAdd key={entry.item.id} entry={entry} />
            ))}
          </div>
        </section>
      ) : null}
      {tracking.stopped.length > 0 ? (
        <Fold title="Taken off" count={tracking.stopped.length} folded>
          <div className="flex flex-col overflow-hidden rounded-xl border border-dashed border-border-normal">
            {tracking.stopped.map((entry) => (
              <CouldAdd key={entry.item.id} entry={entry} />
            ))}
          </div>
        </Fold>
      ) : null}
    </>
  );
}

/** Why an entry is on To do, in a few words. */
function onBecause(because: OnBecause, item: Item): string {
  if (because === "core") return "On from the start";
  if (because === "extra") return `From the ${extra(item.extra ?? "")?.name ?? "extra"} extra`;
  return "You added it";
}

/** One entry on To do: its title to read it, why it's on and what's next, Take off, its tasks, and those said not for us. */
function EntryCardView({ card }: { card: EntryCard }) {
  return (
    <Card className="flex flex-col gap-1 p-0">
      <div className="flex items-center gap-2 px-3 pt-2">
        <ItemLink itemId={card.item.id} className="flex-1 font-semibold text-fg-strong hover:underline">
          {card.item.title}
        </ItemLink>
        <TrackButton item={card.item} />
      </div>
      <Caption as="p" className="px-3">
        {onBecause(card.because, card.item)} · {card.next === null ? "all done" : `next by week ${card.next}`}
      </Caption>
      <div className="flex flex-col">
        {card.tasks.map((task) => (
          <ToDoRow key={task.id} task={task} />
        ))}
      </div>
      {card.skipped.length > 0 ? (
        <div className="flex flex-col px-3 pb-1">
          {card.skipped.map((task) => (
            <NotForUsRow key={task.id} task={task} />
          ))}
        </div>
      ) : null}
    </Card>
  );
}
