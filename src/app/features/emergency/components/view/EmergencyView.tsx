import { Body } from "@sixthshift/design-system/body";
import { Card } from "@sixthshift/design-system/card";
import { DataList, DataListItem } from "@sixthshift/design-system/data-list";
import { Muted } from "@sixthshift/design-system/muted";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { TriangleAlert } from "lucide-react";
import { useAnswersQuery } from "../../../../../api/rpc/facts";
import { usePeopleQuery } from "../../../../../api/rpc/people";
import { useQuietQuery } from "../../../../../api/rpc/quiet";
import { useSettingsQuery } from "../../../../../api/rpc/settings";
import { dayOf, formatDate, isISODate, todayISO } from "../../../../../lib/dates";
import { ALWAYS, type EmergencyInfo, telHref } from "../../../../../lib/emergency";
import { factsOf } from "../../../../../lib/facts";
import { PapersToHand } from "../../../../../pillars/journal/features/papers/components/PapersToHand";
import { handover } from "../../model/handover";
import { WarningSigns } from "../warningSigns/WarningSigns";
import { CallChip } from "./CallChip";
import { CallRow } from "./CallRow";
import { ItsTimeLink } from "./ItsTimeLink";

/** Emergency info as read: the calls, the handover, the papers kept handy, when to call, everyone else and the front desk's numbers. */
export function EmergencyView({ emergency }: { emergency: EmergencyInfo }) {
  const { data: settings } = useSettingsQuery();
  const { people } = usePeopleQuery().data;
  const { data: facts } = useAnswersQuery({ select: factsOf });
  const { data: quiet } = useQuietQuery();
  const { values } = emergency;
  const today = todayISO();
  const carrying = people.find((p) => p.role === "carrying");
  const partner = people.find((p) => p.role === "partner");
  const h = handover({
    values,
    facts,
    carrying: carrying?.name ?? null,
    dueDate: settings.dueDate,
    today,
    // After a loss the pregnancy stops counting: a doctor needs the weeks it ended at, and when.
    lostOn: quiet?.kind === "loss" ? dayOf(quiet.setAt) : null,
  });
  const changedBy = emergency.changed?.by ? people.find((p) => p.id === emergency.changed?.by)?.name : undefined;
  const changedOn = emergency.changed ? emergency.changed.at.slice(0, 10) : undefined;

  return (
    <>
      <nav aria-label="Call" className="flex gap-2">
        <CallChip phone="000" label="Call 000" text="000" />
        {values.birthSuitePhone ? <CallChip phone={values.birthSuitePhone} label="Call the birth suite" text="Birth suite" /> : null}
        {values.carerPhone ? (
          <CallChip shrink phone={values.carerPhone} label={`Call ${values.carer ?? "the midwife or obstetrician"}`} text={values.carer ?? "Midwife or OB"} />
        ) : null}
      </nav>

      <section aria-label="For whoever is treating her" className="flex flex-col overflow-hidden rounded-xl border border-border-subtle bg-bg-normal">
        <header className="flex flex-col gap-0.5 bg-linear-to-br from-(--expecting-accent-soft-from) to-(--expecting-accent-soft-to) px-4 py-3 sm:px-6">
          <p className="font-display text-xl font-semibold text-fg-strong">
            {h.name ?? "Pregnant"}
            {h.born ? <span className="font-normal text-fg-normal">, {h.born.age}</span> : null}
          </p>
          {h.born ? <Body>Born {formatDate(h.born.date, { day: "numeric", month: "short", year: "numeric" })}</Body> : null}
          {h.pregnancy ? <p className="font-medium text-fg-strong">{h.pregnancy}</p> : null}
        </header>
        {h.rows.length > 0 ? (
          <DataList dividers className="px-4 py-3 sm:px-6">
            {h.rows.map((r) => (
              <DataListItem
                key={r.id}
                className={r.alert ? "-mx-4 border-border-danger! border-y bg-bg-danger-subtle px-4 py-2! sm:-mx-6 sm:px-6" : undefined}
                label={
                  r.alert ? (
                    <span className="flex items-start gap-1 font-semibold text-fg-danger">
                      <TriangleAlert aria-hidden size={14} className="mt-0.5" />
                      {r.label}
                    </span>
                  ) : (
                    r.label
                  )
                }
              >
                <span className={r.alert ? "whitespace-pre-line font-semibold" : "whitespace-pre-line"}>
                  {r.value}
                  {r.phone ? (
                    <>
                      {" "}
                      <a href={telHref(r.phone)} className="whitespace-nowrap font-medium text-fg-brand underline">
                        {r.phone}
                      </a>
                    </>
                  ) : null}
                </span>
              </DataListItem>
            ))}
          </DataList>
        ) : null}
        {h.missing.length > 0 ? (
          <Muted as="p" className="border-border-subtle border-t bg-bg-subtle px-4 py-2 sm:px-6">
            Still blank: {h.missing.join(", ")}.
          </Muted>
        ) : null}
      </section>

      <ItsTimeLink />

      <PapersToHand />

      <WarningSigns />

      <section aria-labelledby="emergency-others" className="flex flex-col gap-3">
        <SectionTitle as="h2" id="emergency-others">
          Everyone else to call
        </SectionTitle>
        <ul className="flex flex-col divide-y divide-border-subtle rounded-xl border border-border-subtle bg-bg-normal">
          {values.partnerPhone ? <CallRow label={partner?.name ?? "The other parent"} phone={values.partnerPhone} /> : null}
          {values.gp || values.gpPhone ? <CallRow label="GP" about={values.gp} phone={values.gpPhone} /> : null}
          {values.support ? <CallRow label="Someone else" about={values.support} /> : null}
          {values.minder || values.minderPhone ? <CallRow label="Minding the kids or pets" about={values.minder} phone={values.minderPhone} /> : null}
          {values.backupDriver || values.backupDriverPhone ? (
            <CallRow label="If you can't drive" about={values.backupDriver} phone={values.backupDriverPhone} />
          ) : null}
          {ALWAYS.filter((n) => n.phone !== "000").map((n) => (
            <CallRow key={n.phone} label={n.label} about={n.about} phone={n.phone} />
          ))}
        </ul>
      </section>

      {values.medicare || values.healthFund ? (
        <section aria-labelledby="emergency-desk" className="flex flex-col gap-3">
          <SectionTitle as="h2" id="emergency-desk">
            For the front desk
          </SectionTitle>
          <Card>
            <DataList dividers>
              {[
                ["Medicare", values.medicare],
                ["Health fund", values.healthFund],
              ].flatMap(([label, value]) =>
                value ? (
                  <DataListItem key={label} label={label}>
                    {value}
                  </DataListItem>
                ) : (
                  []
                )
              )}
            </DataList>
          </Card>
        </section>
      ) : null}

      {changedOn && isISODate(changedOn) ? (
        <Muted as="p">
          Last changed {changedBy ? `by ${changedBy} ` : ""}on {formatDate(changedOn)}.
        </Muted>
      ) : null}
    </>
  );
}
