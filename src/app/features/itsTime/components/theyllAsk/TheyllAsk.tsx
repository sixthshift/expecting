import { Body } from "@sixthshift/design-system/body";
import { Card } from "@sixthshift/design-system/card";
import { DataList, DataListItem } from "@sixthshift/design-system/data-list";
import { useEmergencyQuery } from "../../../../../api/rpc/emergency";
import { useAnswersQuery } from "../../../../../api/rpc/facts";
import { useSettingsQuery } from "../../../../../api/rpc/settings";
import { todayISO } from "../../../../../lib/dates";
import { factsOf } from "../../../../../lib/facts";
import { patternOf } from "../../../../../lib/itsTime";
import { PapersToHand } from "../../../../../pillars/journal/features/papers/components/PapersToHand";
import { useItsTimePage } from "../../contexts/ItsTimePageContext";
import { theyllAsk } from "../../model/theyllAsk";
import { Part } from "../Part";

/** When you ring, they'll ask: the call, already answered, in the order a midwife asks. The papers kept handy (the birth plan) are one tap from here, with no signal too. */
export function TheyllAsk() {
  const { start, home, me, carrying } = useItsTimePage();
  const { values } = useEmergencyQuery().data;
  const { data: facts } = useAnswersQuery({ select: factsOf });
  const { data: dueDate } = useSettingsQuery({ select: (s) => s.dueDate });
  const rows = theyllAsk({
    values,
    facts,
    carrying: carrying?.name ?? null,
    dueDate,
    today: todayISO(),
    start,
    pattern: start ? patternOf(start.contractions, new Date()) : null,
    holding: me?.role ?? null,
  });
  // On the night it's under the timer's numbers; before, it's here.
  const hospitalSaid = start ? undefined : values.hospitalSaid;
  return (
    <Part id="theyll-ask" title="When you ring, they'll ask">
      <Card>
        <DataList dividers>
          {rows.map((r) => (
            <DataListItem key={r.key} label={r.label}>
              <span className={r.key === "moving" ? "text-fg-subtle italic" : "whitespace-pre-line"}>{r.value}</span>
            </DataListItem>
          ))}
        </DataList>
      </Card>
      {hospitalSaid ? (
        <Body>
          {home ? "Your midwife" : "Your hospital"} said: <span className="whitespace-pre-line">“{hospitalSaid}”</span>
        </Body>
      ) : null}
      <PapersToHand />
    </Part>
  );
}
