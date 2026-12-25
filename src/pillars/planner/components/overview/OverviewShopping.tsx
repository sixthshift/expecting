import { Muted } from "@sixthshift/design-system/muted";
import { Link } from "@tanstack/react-router";
import { ShoppingBag } from "lucide-react";
import { SHOPPING } from "../../../../lib/planner/lists/builtIn";
import { leftSaying } from "../../../../lib/planner/lists/summaries";
import { useListSummary } from "../../features/lists/hooks/useLines";
import { Part } from "./Part";

/**
 * The shopping, in the Planner's overview: what's left, got and arranged as
 * one bar, and the first few still to get; the way into it (for a shop: Just
 * what's left).
 */
export function OverviewShopping() {
  const list = useListSummary(SHOPPING);

  return (
    <Part id="shopping" title="Shopping" icon={ShoppingBag} tone="keep" to="/planner/shopping" more="The whole list">
      {list ? (
        <Link to="/planner/shopping" className="group flex flex-col gap-2">
          <span className="flex items-center justify-between gap-3">
            <span className="font-medium text-fg-strong group-hover:underline">{leftSaying(list.id, list)}</span>
            {list.total > 0 ? <Muted>{`${list.got} of ${list.total} got`}</Muted> : null}
          </span>
          {list.total > 0 ? <Bar got={list.got} arranged={list.arranged} total={list.total} /> : null}
          {list.next.length > 0 ? (
            <Muted>
              {list.next.join(" · ")}
              {list.left > list.next.length ? ` · and ${list.left - list.next.length} more` : ""}
            </Muted>
          ) : null}
        </Link>
      ) : (
        <Muted>Nothing on it yet.</Muted>
      )}
    </Part>
  );
}

/** Got and arranged, of everything on the list (but the not-needed), as one bar; read out in words. */
function Bar({ got, arranged, total }: { got: number; arranged: number; total: number }) {
  return (
    <span
      role="img"
      aria-label={`${got} of ${total} got${arranged ? `, ${arranged} arranged` : ""}`}
      className="flex h-2 overflow-hidden rounded-full bg-bg-brand-subtle-hovered"
    >
      <span className="bg-(--expecting-mark)" style={{ width: `${(got / total) * 100}%` }} />
      <span className="bg-(--expecting-mark) opacity-50" style={{ width: `${(arranged / total) * 100}%` }} />
    </span>
  );
}
