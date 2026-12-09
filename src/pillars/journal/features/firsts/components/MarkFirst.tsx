import { Body } from "@sixthshift/design-system/body";
import { Button } from "@sixthshift/design-system/button";
import { Muted } from "@sixthshift/design-system/muted";
import { Star } from "lucide-react";
import { useState } from "react";
import { firstsSaves, useFirstsQuery } from "../../../../../api/rpc/firsts";
import { settingsSaves, useSettingsQuery } from "../../../../../api/rpc/settings";
import { useSave } from "../../../../../app/hooks/useSave";
import { FormActions } from "../../../../../components/FormActions";
import { type ISODate, todayISO } from "../../../../../lib/dates";
import { type FirstKey, firstOf, firstsOffered } from "../../../../../lib/journal/firsts";
import { BABY, type Baby } from "../../../../../lib/theme";
import { DayField } from "../../../components/WhenFields";
import { FirstWords } from "./FirstWords";

/**
 * Mark a first: which (those not yet marked, in their order), when (today
 * unless changed), then its question. `first`: start at that one (a task
 * that keeps it). Boy or girl marked while Expecting doesn't know asks
 * whether to use it, as some know and keep it out of the app. `onAdded` once
 * done, with its key.
 */
export function MarkFirst({ first, onAdded }: { first?: FirstKey; onAdded?: (key: FirstKey) => void }) {
  const { data: firsts } = useFirstsQuery();
  const { data: settings } = useSettingsQuery();
  const mark = useSave(firstsSaves.markFirst);
  const saveSettings = useSave(settingsSaves.saveSettings);
  const [chosen, setChosen] = useState<FirstKey | null>(first ?? null);
  const [asking, setAsking] = useState(false);
  const [day, setDay] = useState<ISODate>(todayISO());
  const [marked, setMarked] = useState<FirstKey | null>(null);
  const kept = firsts.find((f) => f.key === marked);
  const left = firstsOffered(settings.baby !== "unknown").filter((f) => !firsts.some((m) => m.key === f.key));

  if (asking) {
    const use = (baby?: Baby) => {
      if (baby) saveSettings({ baby });
      setAsking(false);
    };
    return (
      <div className="flex flex-col gap-3">
        <Body>Should Expecting use it? It would know from here on, and its colours change to match.</Body>
        <div className="flex flex-wrap gap-2">
          <Button intent="brand" onClick={() => use("boy")}>
            {BABY.boy}
          </Button>
          <Button intent="brand" onClick={() => use("girl")}>
            {BABY.girl}
          </Button>
          <Button variant="ghost" onClick={() => use()}>
            Keep it out of the app
          </Button>
        </div>
      </div>
    );
  }

  if (kept) return <FirstWords mark={kept} onDone={() => onAdded?.(kept.key)} />;

  if (chosen) {
    return (
      <form
        className="flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          mark({ key: chosen, day });
          setMarked(chosen);
          if (chosen === "boy-or-girl" && settings.baby === "unknown") setAsking(true);
        }}
      >
        <p className="font-medium text-fg-strong">{firstOf(chosen).title}</p>
        <DayField label="When" value={day} onChange={setDay} />
        <FormActions
          primary={
            <Button type="submit" intent="brand">
              Mark it
            </Button>
          }
          cancel={
            <Button type="button" variant="ghost" onClick={() => setChosen(null)}>
              Another
            </Button>
          }
        />
      </form>
    );
  }

  if (left.length === 0) return <Muted as="p">Every first is marked.</Muted>;
  return (
    <ul className="flex flex-col gap-1" aria-label="Which first">
      {left.map((f) => (
        <li key={f.key}>
          <button
            type="button"
            onClick={() => setChosen(f.key)}
            className="flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-left text-fg-normal hover:bg-bg-normal-hovered"
          >
            <Star aria-hidden size={18} className="text-fg-brand" />
            {f.title}
          </button>
        </li>
      ))}
    </ul>
  );
}
