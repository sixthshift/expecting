import { Button } from "@sixthshift/design-system/button";
import { Checkbox } from "@sixthshift/design-system/checkbox";
import { TextInput } from "@sixthshift/design-system/text-input";
import { type FormEvent, useState } from "react";
import { FormActions } from "../../../../../components/FormActions";
import { type ISODate, timeNow, todayISO } from "../../../../../lib/dates";
import { WhenFields } from "../../../components/WhenFields";

type Draft = { day: ISODate; time: string; body: string; different: boolean };

/** A movement: now unless you say otherwise, a few words if you want, and whether it felt different. */
export function MovementForm({
  initial,
  submitLabel,
  onSave,
  onCancel,
}: {
  initial?: Draft;
  submitLabel: string;
  onSave: (draft: Draft) => void;
  onCancel?: () => void;
}) {
  const [body, setBody] = useState(initial?.body ?? "");
  const [different, setDifferent] = useState(initial?.different ?? false);
  // A new movement is now unless its day or time is changed; it's "now" as it's kept, not as the form opened.
  const [day, setDay] = useState<ISODate | null>(initial?.day ?? null);
  const [time, setTime] = useState<string | null>(initial?.time ?? null);
  const [choosing, setChoosing] = useState(Boolean(initial));
  const today = todayISO();

  function submit(event: FormEvent) {
    event.preventDefault();
    onSave({ day: choosing ? (day ?? today) : today, time: choosing ? (time ?? timeNow()) : timeNow(), body, different });
    if (!initial) {
      setBody("");
      setDifferent(false);
      setChoosing(false);
      setDay(null);
      setTime(null);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <TextInput
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="A few words, if you want"
        aria-label="About the movement"
        maxLength={10_000}
      />
      {choosing ? <WhenFields day={day ?? today} time={time} onDay={setDay} onTime={setTime} /> : null}
      <Checkbox checked={different} onCheckedChange={setDifferent} label="Slower, weaker or stopped?" />
      <FormActions
        primary={
          <Button type="submit" intent="brand" size={initial ? "sm" : "md"}>
            {submitLabel}
          </Button>
        }
        cancel={
          onCancel ? (
            <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
              Cancel
            </Button>
          ) : null
        }
        extra={
          choosing ? null : (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setDay(today);
                setTime(timeNow());
                setChoosing(true);
              }}
            >
              Today, now · Change
            </Button>
          )
        }
      />
    </form>
  );
}
