import { useMemo } from "react";
import { useAnswersQuery } from "../../../../../api/rpc/facts";
import { useListsQuery } from "../../../../../api/rpc/lists";
import type { Line } from "../../../../../content/schema";
import { factsOf } from "../../../../../lib/facts";
import { tailorLines } from "../../../../../lib/planner/lists/lines";
import { type ListSummary, listsOf } from "../../../../../lib/planner/lists/summaries";
import { useItems } from "../../../../library/hooks/useItems";

/** The lines for you: those of the items shown whose own when fits, then your own, as your answers, extras and lines change. */
export function useLines(): Line[] {
  const items = useItems();
  const { data: facts } = useAnswersQuery({ select: factsOf });
  const { data: lists } = useListsQuery();
  return useMemo(() => tailorLines(items, facts, lists.ownLines), [items, facts, lists.ownLines]);
}

/** Every list summed up (`listsOf`): the shopping and the bag, each with where it's up to, as its lines and marks change. */
export function useListSummaries(): ListSummary[] {
  const lines = useLines();
  const { data: marks } = useListsQuery({ select: (l) => l.marks });
  return useMemo(() => listsOf(lines, marks), [lines, marks]);
}

/** One list summed up; undefined while nothing is on it for you. */
export function useListSummary(listId: string): ListSummary | undefined {
  return useListSummaries().find((l) => l.id === listId);
}
