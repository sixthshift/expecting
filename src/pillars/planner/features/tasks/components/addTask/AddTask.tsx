import { DatePicker } from "@sixthshift/design-system/date-picker";
import { FormField } from "@sixthshift/design-system/form-field";
import { useState } from "react";
import { checklistSaves } from "../../../../../../api/rpc/checklist";
import { useNow, useSettingsQuery } from "../../../../../../api/rpc/settings";
import { useSave } from "../../../../../../app/hooks/useSave";
import { type ISODate, todayISO } from "../../../../../../lib/dates";
import { newId } from "../../../../../../lib/outbox";
import { WEEKS, weekDates } from "../../../../../../lib/timeline";
import { AddOne } from "../../../../components/AddOne";

/**
 * A task of our own, for the odd thing Expecting couldn't know: added in the Planner, due by the day
 * you pick (to start, the last of this week; from today to the end of week 42). `text`: its words to
 * start (shared from another app). `onAdded` once it's kept (the capture sheet closes).
 */
export function AddTask({ text, onAdded }: { text?: string; onAdded?: () => void }) {
  const add = useSave(checklistSaves.addOwnTask);
  const { data: settings } = useSettingsQuery();
  const now = useNow();
  const today = todayISO();
  const thisWeek = now === null ? null : weekDates(now, settings.dueDate);
  const last = weekDates(WEEKS.last, settings.dueDate)?.end;
  const [dueOn, setDueOn] = useState<ISODate>(thisWeek && thisWeek.end > today ? thisWeek.end : today);
  return (
    <AddOne
      label="New task"
      placeholder="Add a task"
      add="Add task"
      start={text}
      onAdd={(title) => {
        add({ id: newId(), title, dueOn });
        onAdded?.();
      }}
    >
      <FormField label="Due by">
        <DatePicker
          value={dueOn}
          onValueChange={(d) => (d ? setDueOn(d as ISODate) : null)}
          segmentOrder="dmy"
          weekStartsOn={1}
          clearable={false}
          minDate={today}
          maxDate={last && last > today ? last : undefined}
        />
      </FormField>
    </AddOne>
  );
}
