import { Button } from "@sixthshift/design-system/button";
import { Muted } from "@sixthshift/design-system/muted";
import { Link } from "@tanstack/react-router";
import { CalendarClock, ChevronRight } from "lucide-react";
import { useQuestionsQuery } from "../../../../api/rpc/questions";
import { todayISO } from "../../../../lib/dates";
import { when } from "../../../../lib/labels";
import { APPOINTMENT_WHEN } from "../../../../lib/planner/appointments";
import { openFor } from "../../../../lib/planner/questions";
import { AppointmentCard } from "../../features/appointments/components/AppointmentCard";
import { useAdding } from "../../features/appointments/hooks/useAdding";
import { useAppointmentsAhead } from "../../hooks/useAppointmentsAhead";
import { Part } from "./Part";

/** How many appointments after the next it names. */
const AFTER = 2;

/**
 * The appointments, as they stand: the next given room, how many questions
 * wait for it (to the Questions), the next few after it, and a way to add
 * one. All of them, and those been, are Appointments.
 */
export function OverviewAppointments() {
  const { next, later } = useAppointmentsAhead();
  const { adding, button, form } = useAdding();
  const today = todayISO();
  return (
    <Part id="overview-appointments" title="Appointments" icon={CalendarClock} tone="appointments" to="/planner/appointments" more="All" action={button}>
      {form}
      {next ? (
        <>
          <AppointmentCard appointment={next} size="md" />
          <QuestionsWaiting appointmentId={next.id} />
        </>
      ) : adding ? null : (
        <Muted as="p">None coming up. Add one once it's booked.</Muted>
      )}
      {later.length > 0 ? (
        <ul aria-label="After that" className="flex flex-col divide-y divide-border-subtle">
          {later.slice(0, AFTER).map((a) => (
            <li key={a.id} className="flex flex-col py-2 first:pt-0">
              <span className="font-medium text-fg-strong">{a.title}</span>
              <Muted>{when(a.day, a.time, today, APPOINTMENT_WHEN)}</Muted>
            </li>
          ))}
          {later.length > AFTER ? <li className="py-2 text-sm text-fg-subtle">and {later.length - AFTER} more</li> : null}
        </ul>
      ) : null}
    </Part>
  );
}

/** Under the next appointment: how many questions are waiting for it, to the Questions. */
function QuestionsWaiting({ appointmentId }: { appointmentId: string }) {
  const { data: waiting } = useQuestionsQuery({ select: (questions) => openFor(questions, appointmentId).length });
  return (
    <Button asChild inline intent="brand" className="-mt-1 min-h-11 w-fit gap-1">
      <Link to="/planner/questions">
        {waiting === 0 ? "Nothing to ask yet: add a question" : waiting === 1 ? "1 question to ask" : `${waiting} questions to ask`}
        <ChevronRight aria-hidden size={16} />
      </Link>
    </Button>
  );
}
