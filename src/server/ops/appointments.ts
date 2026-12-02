// Appointments: kept, changed and taken away by either of you, or Claude as
// one of you (src/api/rpc/appointments.ts, src/api/mcp/tools/planner.ts).

import { z } from "zod";
import { AppointmentsRepo } from "../../db/models/appointments/repo";
import { isISODate, TIME, todayISO } from "../../lib/dates";
import { type Appointment, splitAppointments } from "../../lib/planner/appointments";
import { type Act, Refused } from "./act";

export const appointmentInput = z
  .object({
    id: z.uuid(),
    title: z.string().trim().min(1).max(200),
    day: z.string().refine(isISODate, "Not a date"),
    time: z.string().regex(TIME).nullable(),
    place: z.string().max(500).nullable(),
    notes: z.string().max(10_000).nullable(),
  })
  .strict();

export type AppointmentInput = z.input<typeof appointmentInput>;

export function addAppointment(act: Act, input: AppointmentInput): Appointment {
  return new AppointmentsRepo(act.db).add(appointmentInput.parse(input), act.personId, act.at);
}

/** Change one, as a whole. One taken away meanwhile (by the other of you) can't be. */
export function editAppointment(act: Act, input: AppointmentInput): void {
  const data = appointmentInput.parse(input);
  const repo = new AppointmentsRepo(act.db);
  if (!repo.list().some((a) => a.id === data.id)) throw new Refused("That appointment was taken away, so it can't be changed.");
  repo.edit(data, act.personId, act.at);
}

/** Take one away (cancelled); what it was, or null if it already went. */
export function deleteAppointment(act: Act, id: string): Appointment | null {
  const repo = new AppointmentsRepo(act.db);
  const was = repo.list().find((a) => a.id === id) ?? null;
  if (was) repo.delete(id);
  return was;
}

/** The appointments still ahead when `act` was made, today's included, earliest first. */
export function appointmentsAhead(act: Act): Appointment[] {
  return splitAppointments(new AppointmentsRepo(act.db).list(), todayISO(act.at)).ahead;
}
