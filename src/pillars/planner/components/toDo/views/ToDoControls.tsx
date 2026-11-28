import { ToggleGroup } from "@sixthshift/design-system/toggle-group";
import { usePeopleQuery } from "../../../../../api/rpc/people";
import { otherName } from "../../../../../lib/people";
import { TODO_VIEWS, type ToDoView, VIEW_LABEL, type Whose } from "../../../../../lib/planner/views";
import { useToDoView } from "../../../hooks/useToDoView";

/** Above To do: the ways to look at it, one at a time, and whose: everyone's, yours alone, or the other one's. */
export function ToDoControls() {
  const { view, whose, show } = useToDoView();
  const { data: people } = usePeopleQuery();
  const other = otherName(people.people, people.me);
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <ToggleGroup
        type="single"
        variant="outline"
        size="sm"
        appearance="separate"
        aria-label="Show To do by"
        value={view}
        onValueChange={(value) => show({ view: (value || "when") as ToDoView })}
        options={TODO_VIEWS.map((v) => ({ value: v, label: VIEW_LABEL[v] }))}
      />
      <ToggleGroup
        type="single"
        variant="outline"
        size="sm"
        aria-label="Whose"
        value={whose}
        onValueChange={(value) => show({ whose: (value || "everyone") as Whose })}
        options={[
          { value: "everyone", label: "Everyone" },
          { value: "mine", label: "Mine" },
          { value: "theirs", label: `${other}'s` },
        ]}
      />
    </div>
  );
}
