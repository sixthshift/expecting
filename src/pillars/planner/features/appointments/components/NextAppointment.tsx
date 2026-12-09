import { Body } from "@sixthshift/design-system/body";
import { Card } from "@sixthshift/design-system/card";
import { Muted } from "@sixthshift/design-system/muted";
import { Link } from "@tanstack/react-router";
import { CalendarClock, ChevronRight, MapPin } from "lucide-react";
import { useAppointmentsQuery } from "../../../../../api/rpc/appointments";
import { useQuestionsQuery } from "../../../../../api/rpc/questions";
import { todayISO } from "../../../../../lib/dates";
import { when } from "../../../../../lib/labels";
import { APPOINTMENT_WHEN, appointmentSoon, nextAppointment } from "../../../../../lib/planner/appointments";
import { openFor } from "../../../../../lib/planner/questions";

/**
 * On Home: the next appointment, once it's within a fortnight, with how
 * many questions are waiting for it; the way to them in the Planner. Nothing
 * further off: it's in the Planner until it's close. `null` lets Home
 * show the questions waiting on their own instead.
 */
export function NextAppointment() {
  const { data: appointments } = useAppointmentsQuery();
  const today = todayISO();
  const next = nextAppointment(appointments, today);
  const { data: waiting } = useQuestionsQuery({ select: (questions) => (next ? openFor(questions, next.id).length : 0) });
  const soon = next ? appointmentSoon(next, today) : null;
  if (!next || !soon) return null;
  return (
    <section aria-labelledby="next-appointment" className="flex flex-col gap-2">
      <h2 id="next-appointment" className="text-sm font-semibold text-fg-normal">
        {soon === "Today" ? "Appointment today" : "Next appointment"}
      </h2>
      <Card size="sm" className="flex flex-col gap-1">
        <p className="flex items-center gap-2 font-display text-lg font-semibold text-fg-strong">
          <CalendarClock aria-hidden size={18} className="shrink-0 text-fg-brand" />
          {next.title}
        </p>
        <Body className="pl-6.5">
          {soon === "Today" || soon === "Tomorrow" ? `${soon} · ` : null}
          {when(next.day, next.time, today, APPOINTMENT_WHEN)}
        </Body>
        {next.place ? (
          <Muted as="p" className="flex items-center gap-1 pl-6.5">
            <MapPin aria-hidden size={14} className="shrink-0" />
            {next.place}
          </Muted>
        ) : null}
        <Link to="/planner/questions" className="-mb-2 flex min-h-11 items-center gap-1 pl-6.5 text-sm text-fg-subtle hover:text-fg-normal">
          {waiting === 0 ? "No questions for it yet" : waiting === 1 ? "1 question to ask" : `${waiting} questions to ask`}
          <ChevronRight aria-hidden size={16} />
        </Link>
      </Card>
    </section>
  );
}
